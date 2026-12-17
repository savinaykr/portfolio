---
title: "Running Qwen4 35B-A3B at 128K Context on an 8 GB RTX 2060 SUPER"
date: "2026-12-17"
excerpt: "A systems engineering deep dive into running a 35B multimodal MoE model at 128K context for daily agentic coding on a 2019 8 GB GPU — covering VRAM budgeting, mixed q8/turbo4 KV caching, MTP speculative decoding, vision OOM traps, and real 80K+ benchmarks."
slug: "running-qwen4-35b-on-8gb-rtx-2060-super"
---

Most advice around local LLMs assumes you need 24 GB+ of VRAM before a model becomes useful for real agentic coding. That assumption holds for dense models, but sparse Mixture-of-Experts (MoE) architectures change the math completely.

With careful VRAM budgeting, KV cache quantization, speculative decoding, and OS-level GPU dedication, I got **Qwen4-35B-A3B** (35B total parameters, ~3B active per token, multimodal vision, full **128K context**) running reliably on a 2019 **8 GB NVIDIA RTX 2060 SUPER** as my daily coding backend. Not as a 10-token toy prompt, but for real 80K+ token coding sessions with tool calls, pasted screenshots, and context compaction.

Getting there was not plug-and-play. This post walks through the exact configuration, the failure modes I hit, and the measured benchmarks.

## Hardware and model baseline

The server is a compact homelab machine built around older desktop parts rather than workstation GPUs:

- **GPU:** NVIDIA GeForce RTX 2060 SUPER (8 GiB VRAM, Turing `sm_75`, PCIe 3.0 x16) running `nvidia-driver-620-open`
- **CPU:** AMD Ryzen 7 3700X (8 cores / 16 threads)
- **System RAM:** 48 GB DDR4 across 4 single-rank DIMMs tuned in BIOS from `2133 MT/s` to `3200 MT/s` (`1600 MHz` 1:1 FCLK) plus a 16 GiB swapfile
- **OS:** Ubuntu 26.04 LTS running permanently headless (`multi-user.target`)
- **Model & GGUF:** Unsloth `Qwen4-35B-A3B-UD-Q4_K_XL` (`Qwen4-35B-A3B-UD-Q4_K_XL-00001-of-00002.gguf`, 2-part split) paired with `mmproj-F16.gguf` (`858 MB`) for multimodal vision

Three architectural properties of **Qwen4-35B-A3B** make it uniquely well-suited to an 8 GB VRAM + 48 GB RAM split:

1. **Sparse MoE activation:** Out of 35B total parameters across 10,496 routed experts, only ~3B parameters are active per token. Hot experts stay pinned in VRAM while colder experts live in pinned host memory.
2. **Hybrid linear and sparse attention:** Most layers use linear attention (Gated Delta Networks) with sparse full-attention layers, keeping 128K context memory tractable compared to pure quadratic attention models.
3. **In-file Multi-Token Prediction (MTP):** Draft heads baked directly into the GGUF give lossless speculative decoding without managing a separate draft model.

## Inference engine and launch configuration

I serve the model using **RustingStrata v1.8.3** with CUDA. Its tiered MoE cache, `--arena` pinned host-memory allocator (for maximum PCIe DMA throughput when fetching cold experts), lossless `--mtp 2` speculative drafting, and `turbo4` KV cache quantization turned out to be decisive on 8 GB VRAM.

Here is the exact production launch command managed by a user `systemd` service:

```bash
rustingstrata serve \
  --model /path/to/models/Qwen4-35B-A3B-UD-Q4_K_XL-00001-of-00002.gguf \
  --mmproj /path/to/models/mmproj-F16.gguf \
  --alias "qwen4-35b-a3b" \
  --addr "0.0.0.0:8080" \
  --allowed-hosts "llm.example.com" \
  --gpu \
  --pin \
  --arena \
  --threads 6 \
  --tail-skip 0 \
  --k q8 \
  --v turbo4 \
  --ctx 131072 \
  --chunk 2048 \
  --mtp 2 \
  --short 32 \
  --preserve-thinking true \
  --thinking-budget 4096 \
  --dry-multiplier 0.8 \
  --presence-penalty 1.0 \
  --temp 0.6 \
  --top-p 0.95 \
  --top-k 20 \
  --min-p 0.0 \
  --prompt-cache /path/to/prompt_cache/
```

A few deliberate choices in those flags matter a lot:

- **`--tail-skip 0`:** Preserves exact MoE routing with zero quality degradation.
- **`--threads 6 --pin`:** Pins 6 CPU expert-worker threads to physical cores on the Ryzen 7 3700X while leaving 2 cores free for the GPU driver thread, OS, and background homelab containers.
- **`--preserve-thinking true --thinking-budget 4096`:** Keeps reasoning history cached across coding-agent turns while cleanly capping runaway `<think>` blocks at 4,096 tokens.
- **`--vram-margin` intentionally omitted (headless):** Keeps the engine's built-in 512 MB expert-allocation reserve without triggering a post-startup vision bug (more on that below).
- **Single slot (`--parallel 1` default) and no `--auto-unload`:** The model stays hot in VRAM 24/7 (~10 W idle) with zero reload delay and maximum expert capacity per request.

![nvidia-smi and RustingStrata startup VRAM allocation on RTX 2060 SUPER](/blog/qwen4-2060-super/01-vram-budget-startup.webp)

*Headless GPU baseline after 70+ hours of continuous uptime (PID `33346`, `Dec 14` → `Dec 17`, zero OOMs): `rustingstrata` is the sole GPU process (`7,322 MiB`, active at `97%` GPU utilization), holding `1,288 / 10,496` MoE experts in `2,568 MB` alongside the `1,040 MB` 128K `q8/turbo4` KV cache and `636 MB` prefill scratch.*

## The 8 GB VRAM budget and why mixed `q8/turbo4` won

On an 8 GiB card, every megabyte determines how many MoE experts stay resident on the GPU versus streaming over PCIe 3.0. With `--ctx 131072` (`128K` tokens) and `--chunk 2048`, the startup allocation breaks down cleanly:

- **128K KV cache (`--k q8 --v turbo4`):** `1,040 MB` pre-allocated
- **Prefill scratch (`--chunk 2048`):** `636 MB`
- **GPU-resident MoE experts:** **`1,288 / 10,496` experts (`2,568 MB`)**
- **Remaining VRAM:** Attention layers, shared/dense weights, MTP heads, CUDA context/graph capture buffers, and built-in headroom

Notice the asymmetric KV cache setting: **8-bit Keys (`--k q8`) paired with 4-bit `turbo4` Values (`--v turbo4`)**.

I did not start there. Initially, I ran symmetric `--k turbo4 --v turbo4` alongside `--temp 1.0` and `--presence-penalty 0` to squeeze out maximum expert cache. That config hit a subtle failure mode during a real **83,825-token session compaction** with an embedded image: the model entered a repetition loop and burned all the way to the `16,384`-token output cap (`finish=length`) in `344.63 s`.

Switching to **`--k q8 --v turbo4`** with **`--temp 0.6 --presence-penalty 1.0`** delivered two wins on the exact same `83,825`-token prompt:

1. **Coherence restored past 80K context:** Compaction terminated cleanly (`finish=stop`) in `2,227` tokens (`47.71 s`) with zero repetition loops.
2. **+13.2% faster cold prefill (`566.4 → 641.1 tok/s`):** Storing Keys in `q8` avoids `turbo4`'s Walsh-Hadamard rotation and dequantization overhead on every attention key read, making the higher-precision key cache actually *faster* during long prefill.

## Going permanently headless to dedicate 100% of VRAM

Early on, KDE Plasma Wayland and background media/photo services (Jellyfin and Immich) shared the RTX 2060 SUPER. Even idle, a desktop compositor plus a browser easily eats **200–450 MiB of VRAM** — and a single GPU transcode or thumbnail job could spike VRAM enough to trigger `CUDA_ERROR_OUT_OF_MEMORY` mid-generation.

Since this machine lives in a corner and I work from my laptop over SSH and Tailscale, I converted it into a dedicated headless AI server:

1. **Moved Jellyfin and Immich to CPU-only** so zero competing CUDA contexts touch the GPU.
2. **Stopped `sddm` and set `multi-user.target` as default**, plus enabled `loginctl enable-linger` so user `systemd` services start automatically on boot without a GUI login.
3. **Hardened physical controls** with a `systemd-logind` drop-in setting case power and reboot key actions to `ignore`, and documented the exact `--vram-margin 1024` safety rule in case a local desktop session is ever temporarily needed.

Reclaiming desktop VRAM increased GPU-resident MoE experts from **`1,066` → `1,288–1,435`** (+20% to +35% more hot experts in VRAM), eliminating desktop OOMs and adding a consistent **+4–6%** lift across decode workloads.

## The subtle vision trap: fixing an 11.8× CPU fallback

After adding `--mmproj mmproj-F16.gguf` so I could paste UI screenshots directly into my coding agent, a small `46×24`-token image took **`36.5 seconds`** just to encode. Checking the logs revealed why:

```text
vision: out of memory: 19–81 MiB requested ... would cut into the 512 MiB --vram-margin
```

Even with ~300–400 MiB of genuine free VRAM available, every vision layer was being silently rejected and pushed onto the CPU.

The root cause was an interaction between startup expert allocation and CUDA graph capture:

1. At boot, when an explicit `--vram-margin 512` flag was passed, the allocator packed GPU experts right up to that `512 MiB` floor.
2. Next, CUDA graph capture borrowed ~`215 MiB`, leaving actual free VRAM slightly *below* `512 MiB`.
3. Later, when a pasted image triggered `mmproj` layers (`19–81 MiB` each), the strict runtime guard saw `free - requested < 512 MiB` and fell back to CPU execution.

The fix was counterintuitive: **remove `--vram-margin` entirely in headless mode**. Without the explicit post-startup flag, `RustingStrata` still honors its built-in 512 MB reserve during expert placement, while allowing on-demand vision layers to allocate cleanly into real free VRAM.

Once updated, every resolution moved cleanly to GPU with zero OOMs:

- **Agentic chat screenshot (`46×24` tokens):** **`36.5 s → 3.1 s`** (**11.8× faster**)
- **Full `1920×1080` display capture (`60×34` tokens):** **`9.0 s`** on GPU
- **Full `2560×1440` display capture (`80×45` tokens):** **`26.4 s`** on GPU

![RustingStrata logs showing 3.0–3.1s GPU vision encoding at 76K–107K context](/blog/qwen4-2060-super/02-gpu-vision-high-context-logs.webp)

*Live `76K–107K` context turns after omitting `--vram-margin`: `46×24` image inputs encode in `3.0–3.1 s` on the GPU while cached follow-up turns sustain `43.6–46.7 tok/s` with 98–99% prefix KV reuse.*

## BIOS RAM tuning and discovering the PCIe 3.0 wall

My motherboard had left all four DDR4 sticks (two 16 GB + two 8 GB single-rank DIMMs) running at JEDEC **`2133 MT/s`**. Enabling DOCP/manual BIOS tuning brought them up to **`3200 MT/s`** with **`1600 MHz` 1:1 FCLK**, verified clean under `stress-ng --verify` (`~43.9 GB/s` STREAM memory bandwidth and zero MCE/EDAC kernel errors).

I expected a +50% memory clock jump to dramatically accelerate CPU-offloaded MoE experts. Instead, cold coding decode moved only **+4.6%** (`41.7 → 43.6 tok/s`).

The reason is **PCIe 3.0 x16**: dual-channel DDR4-2133 already delivers more than enough bandwidth to saturate the RTX 2060 SUPER's ~12.5 GB/s effective PCIe 3.0 host-to-device transfer ceiling. Once the PCIe bus is saturated, overclocking system RAM hits diminishing returns quickly — keeping experts hot in VRAM and getting high MTP acceptance rates matter far more.

## Benchmarks: MTP acceptance, 80K cold prefill, TTFT, and sustained decode

All numbers below were measured on the final headless **`RustingStrata v1.8.3` (`--k q8 --v turbo4`, `--mtp 2`, DDR4-3200)** setup across synthetic coding suites and real multi-turn OpenCode sessions:

```text
==========================================================================
Qwen4-35B-A3B-UD-Q4_K_XL | RTX 2060 SUPER 8 GB | Ryzen 7 3700X | 48 GB RAM
==========================================================================
GPU Expert Cache          : 1,288 / 10,496 experts in VRAM (2,568 MB)
GPU Expert Hit Rate       : 35–40% cold | 50–62% warm & 80K ctx | 74–85% batch (peak 84.7%)
MTP Acceptance (--mtp 2)  : 80–91% coding/tool calls (90.6% cold bench; 84.4% avg)
                            61–79% natural prose / translation

Cold Prefill (~80K, 0 cached)
  - 83,825 tok (+ image)  : 641.1 tok/s | ~131 s prefill TTFT (~134 s incl. 3.1 s vision)
  - 61,579–74,601 tok     : 576.6–583.1 tok/s | ~106–129 s TTFT
Warm Prefill (~12K)       : 808–834 tok/s (needle-in-a-haystack PASS)
Cached Turn Follow-ups    : ~1–5 s TTFT (98–99% prefix KV hit)

Sustained Decode (1,000+ tok @ 61K–84K ctx)
  - 83,825 tok prompt     : 46.7 tok/s sustained over 2,227 tok (47.7 s)
  - 61K–75K tok prompts   : 46.2–47.9 tok/s across 1,514–2,619 generated tok
Live 110.6K OpenCode Ctx  : 45.9 tok/s at 110,592 tok (84% ctx; 63.4 tok/s peak @ 100K+)
Warm Coding & Short Batch : 52–72 tok/s coding | 73–78.9 tok/s warm short-context batch
==========================================================================
```

A few practical takeaways stand out from real-world runs:

- **Lossless MTP shines on structured code:** Because `--mtp 2` predicts code syntax, indentation, and tool-call JSON reliably, acceptance stays around **80%–91%** (`96/106` = `90.6%` on a cold binary-search prompt; `76.7%–91.3%` in live agent turns). Even on natural language, where tokens are less predictable, it still holds **61%–79%**.
- **80K–110K context doesn't collapse decode speed:** Even with 83.8K tokens in the KV cache, sustained generation over 2,200+ output tokens held steady at **46.7 tok/s** — and live OpenCode turns at **110,592 tokens (84% of the 128K window)** still run at **45.9 tok/s**, comfortably faster than human reading speed.
- **Prefix caching makes multi-turn feel instant:** Only a *cold* 80K miss pays the ~2-minute prefill penalty. Normal turn-by-turn agent steps with 98%–99% KV cache reuse respond in **1 to 5 seconds**.

![RustingStrata live telemetry showing 73–78.9 tok/s decode, 74–85% GPU expert hit rates, and MTP acceptance](/blog/qwen4-2060-super/03-mtp-decode-telemetry.webp)

*Manual short-context translation batch capture: `73–78.9 tok/s` decode, `74.5%–84.7%` GPU expert cache hit rates, and `60.9%–76.4%` MTP draft acceptance (structured coding turns run `80%–91%`).*

## Single-slot KV cache economics and daily workflow

On an 8 GB GPU, protecting that single cached context slot is half the battle.

I tested `--parallel 2` to handle concurrent agent requests, and it is strictly worse on this hardware: splitting KV memory and halving GPU-resident experts cuts throughput and disables MTP speculative drafting. Keeping `--parallel 1` preserves full speed, which makes **cache eviction** the primary operational hazard.

Whenever a background automation job (such as an automated subtitle translation batch) or a stray concurrent subagent hit the server during the day, it flushed my active 75K–100K coding KV cache — forcing a fresh ~2-minute cold prefill on my very next prompt.

The fix was pure scheduling:

- **Nightly bulk backfill window:** Heavy bulk background LLM jobs now run on a nightly `systemd` timer from **`02:00` to `08:00`** with a hard deadline cutoff, protecting interactive daytime coding sessions from bulk cache eviction.
- **Private remote endpoints:** The inference server is exposed privately over Tailscale + Caddy wildcard HTTPS to **OpenCode** (CLI and Web UI from my laptop) and **Hermes** (a personal agent accessible over Telegram and web).

![OpenCode session running Qwen4 35B-A3B locally at 110,592 tokens context and 45.9 tok/s](/blog/qwen4-2060-super/04-opencode-110k-context-session.webp)

*Daily agentic coding in OpenCode backed by local `Qwen4 35B-A3B (UD-Q4_K_XL)` via `RustingStrata`: `110,592` tokens (`84%` of the 128K window) sustaining `45.9 tok/s`.*

## Honest tradeoffs and when cloud still wins

This setup is genuinely useful every day, so it is worth being clear about where the edges are:

- **Cold 80K misses still hurt:** Flushing the cache at high context costs ~120–135 seconds before the first token arrives.
- **Single-user concurrency:** With `--parallel 1`, heavy background tasks and interactive coding cannot share the GPU without queue latency or cache ping-pong.
- **PCIe 3.0 is the hardware ceiling:** A modern PCIe 4.0/5.0 x16 rig or a 16 GB+ GPU would push offloaded MoE speeds significantly higher without changing anything else.
- **Frontier reasoning:** For novel system design or deep multi-file architectural debugging where raw model intelligence matters most, frontier cloud models still hold a clear edge.

Even with those limits, getting **45–79 tok/s**, **128K context**, and **3-second GPU vision** out of a seven-year-old 8 GB gaming card covers the vast majority of daily coding, debugging, refactoring, and background automation at zero marginal API cost.

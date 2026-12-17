"use client";

import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { CheckCircle2, XCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "../ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "../ui/dialog";
import { LoadingButton } from "../ui/loading-button";
import { sendMailContactEmail } from "./contactActions";

const schema = yup.object().shape({
  name: yup.string().trim().max(120).required("Name is required"),
  contact: yup
    .string()
    .trim()
    .email("Please enter a valid email address")
    .max(254)
    .required("Email is required"),
  subject: yup.string().required("Subject is required"),
  message: yup
    .string()
    .trim()
    .min(5, "Message must be at least 5 characters")
    .max(5000)
    .required("Message is required"),
  website: yup.string().default(""),
});

type ContactFormValues = yup.InferType<typeof schema>;

export function ContactCard() {
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ContactFormValues>({
    resolver: yupResolver(schema),
    defaultValues: {
      name: "",
      contact: "",
      subject: "",
      message: "",
      website: "",
    },
  });

  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [isError, setIsError] = React.useState("");

  const onSubmit = handleSubmit(async (data) => {
    try {
      setIsLoading(true);
      setIsError("");
      const result = await sendMailContactEmail({
        name: data.name,
        subject: data.subject,
        email: data.contact,
        message: data.message,
        website: data.website,
      });
      if (!result.ok) {
        setIsError(result.error || "An error occurred, please try again later.");
      } else {
        reset();
      }
    } catch {
      setIsError("An error occurred, please try again later.");
    } finally {
      setIsLoading(false);
      setIsDialogOpen(true);
    }
  });

  return (
    <Card className="terminal-card w-full">
      <CardHeader>
        <CardTitle>Send a message</CardTitle>
        <CardDescription>I&rsquo;ll reply directly to your inbox.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} noValidate>
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
            {...register("website")}
          />
          <div className="grid w-full items-center gap-4">
            <div className="flex flex-col space-y-1.5">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                placeholder="Your name"
                autoComplete="name"
                {...register("name")}
              />
              {errors.name && (
                <p role="alert" className="text-xs text-red-400">
                  {errors.name.message}
                </p>
              )}
            </div>
            <div className="flex flex-col space-y-1.5">
              <Label htmlFor="contact-email">Email</Label>
              <Input
                id="contact-email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                {...register("contact")}
              />
              {errors.contact && (
                <p role="alert" className="text-xs text-red-400">
                  {errors.contact.message}
                </p>
              )}
            </div>
            <div className="flex flex-col space-y-1.5">
              <Label htmlFor="subject">Subject</Label>
              <Controller
                name="subject"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="subject">
                      <SelectValue placeholder="Select a subject" />
                    </SelectTrigger>
                    <SelectContent position="popper">
                      <SelectItem value="enquiry">Enquiry ❓</SelectItem>
                      <SelectItem value="suggestion">Suggestions 💡</SelectItem>
                      <SelectItem value="collaboration">
                        Collaboration 🤝
                      </SelectItem>
                      <SelectItem value="hire">Hire Me 👋💼</SelectItem>
                      <SelectItem value="social">Social Media 📱</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.subject && (
                <p role="alert" className="text-xs text-red-400">
                  {errors.subject.message}
                </p>
              )}
            </div>
            <div className="flex flex-col space-y-1.5">
              <Label htmlFor="contact-message">Message</Label>
              <Textarea
                id="contact-message"
                placeholder="Briefly describe your question or proposal."
                {...register("message")}
              />
              {errors.message && (
                <p role="alert" className="text-xs text-red-400">
                  {errors.message.message}
                </p>
              )}
            </div>
          </div>
          <CardFooter className="pt-4 px-0 flex justify-between">
            <Button type="button" variant="outline" onClick={() => reset()}>
              Reset
            </Button>
            <LoadingButton loading={isLoading} type="submit">
              Send
            </LoadingButton>
          </CardFooter>
        </form>
      </CardContent>
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          {!isError ? (
            <>
              <DialogTitle>Thank you!</DialogTitle>
              <div className="flex justify-center w-full p-2">
                <CheckCircle2 className="size-16 text-green-500" aria-hidden />
              </div>
              <DialogDescription className="text-center">
                Your message has been sent. I&rsquo;ll get back to you as soon
                as possible.
              </DialogDescription>
            </>
          ) : (
            <>
              <DialogTitle>Oops!</DialogTitle>
              <div className="flex justify-center w-full p-2">
                <XCircle className="size-16 text-red-500" aria-hidden />
              </div>
              <DialogDescription className="text-center">
                {isError}
              </DialogDescription>
            </>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
}

export default ContactCard;

import { useRef, useState, type FormEvent } from "react";
import { ArrowUpRight, X } from "lucide-react";

export default function Contact() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<"ready" | "sending" | "sent" | "error">("ready");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "sending") return;
    const form = event.currentTarget;
    setState("sending");
    try {
      const response = await fetch("/.netlify/functions/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (!response.ok || !(await response.json()).success) throw new Error();
      form.reset();
      setState("sent");
    } catch {
      setState("error");
    }
  }

  return <>
    <button className="write" onClick={() => {
      if (state === "sent") setState("ready");
      dialog.current?.showModal();
    }}>Send a message <ArrowUpRight size={17}/></button>
    <dialog className="contact-form" ref={dialog} aria-labelledby="message-title">
      <div>
        <h3 id="message-title">Get in touch</h3>
        <button aria-label="Close message form" onClick={() => dialog.current?.close()}><X size={21}/></button>
      </div>
      {state === "sent" ? <p role="status">Thanks for reaching out. Your message was sent.</p> :
        <form onSubmit={submit}>
          <label>Name<input name="name" autoComplete="name" required maxLength={100}/></label>
          <label>Email<input type="email" name="email" autoComplete="email" required maxLength={254}/></label>
          <label>Message<textarea name="message" required rows={4} maxLength={5000}/></label>
          <input name="website" hidden autoComplete="off" tabIndex={-1}/>
          {state === "error" && <p role="alert">Couldn’t send your message. Try again or email mayankt9043@gmail.com directly.</p>}
          <button className="write" disabled={state==="sending"}>{state==="sending"?"Sending…":"Send message"}</button>
        </form>}
    </dialog>
  </>;
}

// Contact details for the form. The email also stands in contact.html and in every footer.
// Leave the phone empty and the site hides it.
const CONTACT = {
  email: "hello@nimblebooks.in",
  phone: ""
};

{
  const byId = (id) => document.getElementById(id);

  // Runs only on the contact page
  if (byId("quoteForm")) {
    // Contact details
    for (const kind of ["phone"]) {
      const value = CONTACT[kind];
      if (!value) continue;
      const line = document.querySelector(`[data-contact="${kind}"]`);
      const link = line.querySelector("a");
      link.textContent = value;
      link.href = `tel:${value.replace(/[^+\d]/g, "")}`;
      line.hidden = false;
    }

    // Enquiry form. With a key in form-key.js it sends the details to our mailbox.
    // Without one, it writes an email on the visitor's own device.
    const val = (id) => byId(id).value.trim();
    const form = byId("quoteForm");
    const sendBtn = byId("sendBtn");
    const key = typeof FORM_KEY === "string" ? FORM_KEY.trim() : "";
    const canSend = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(key);
    if (canSend) {
      sendBtn.textContent = "Send my request";
      byId("formNote").textContent = "We use these details only to reply to you and prepare your proposal.";
    }
    const show = (note, message) => {
      byId("result").hidden = false;
      byId("resultNote").textContent = note;
      byId("resultText").textContent = message;
      byId("resultText").hidden = byId("copyBtn").hidden = !message;
    };
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (sendBtn.disabled) return;
      const subject = `Call request: ${val("f-biz")}`;
      const fields = {
        Name: val("f-name"),
        Business: val("f-biz"),
        Email: val("f-email"),
        Phone: val("f-phone"),
        Call: `${val("f-day")}, ${val("f-time")} New Zealand time`,
        Work: val("f-type"),
        Message: val("f-msg") || "None"
      };
      const body = Object.entries(fields).map(([k, v]) => `${k}: ${v}`).join("\n");
      const message = `To: ${CONTACT.email}\nSubject: ${subject}\n\n${body}`;
      if (!canSend) {
        show(`Your email app should open with this message, ready to send. If it didn't, copy the message and send it to ${CONTACT.email}.`, message);
        window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        return;
      }
      sendBtn.disabled = true;
      sendBtn.textContent = "Sending";
      let sent = false;
      try {
        const reply = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            access_key: key,
            subject,
            from_name: "Nimble Books website",
            replyto: fields.Email,
            botcheck: byId("f-check").checked,
            ...fields
          }),
          signal: AbortSignal.timeout(20000)
        });
        sent = reply.ok && (await reply.json()).success === true;
      } catch { /* shown below as not sent */ }
      sendBtn.disabled = false;
      sendBtn.textContent = "Send my request";
      if (sent) {
        form.reset();
        show("Thank you. We have your request, and we will reply by email to confirm the time.", "");
      } else {
        show(`Sorry, this could not be sent. Please try again, or copy the message below and email it to ${CONTACT.email}.`, message);
      }
    });
    byId("copyBtn").addEventListener("click", async () => {
      const btn = byId("copyBtn");
      try { await navigator.clipboard.writeText(byId("resultText").textContent); btn.textContent = "Copied"; }
      catch { btn.textContent = "Select the text above to copy it"; }
      setTimeout(() => { btn.textContent = "Copy the message"; }, 2500);
    });
  }
}

// The Industries tab closes on a click elsewhere, on a choice, or with Escape
{
  const tab = document.querySelector("header .tab");
  if (tab) {
    document.addEventListener("click", (e) => {
      if (!tab.contains(e.target) || e.target.closest("a")) tab.open = false;
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && tab.open) { tab.open = false; tab.querySelector("summary").focus(); }
    });
  }
}

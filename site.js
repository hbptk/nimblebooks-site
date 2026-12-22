// Contact details. Leave a value empty and the site hides it.
// Fill in the email only after the mailbox exists and a test message has arrived.
const CONTACT = {
  email: "",
  phone: ""
};

{
  const byId = (id) => document.getElementById(id);

  // Runs only on the contact page
  if (byId("quoteForm")) {
    // Contact details
    for (const kind of ["email", "phone"]) {
      const value = CONTACT[kind];
      if (!value) continue;
      const line = document.querySelector(`[data-contact="${kind}"]`);
      const link = line.querySelector("a");
      link.textContent = value;
      link.href = kind === "email" ? `mailto:${value}` : `tel:${value.replace(/[^+\d]/g, "")}`;
      line.hidden = false;
    }
    byId("closedNote").hidden = Boolean(CONTACT.email || CONTACT.phone);

    // Enquiry form: writes an email on the visitor's own device
    const val = (id) => byId(id).value.trim();
    byId("quoteForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const subject = `Proposal request: ${val("f-biz")}`;
      const body = [
        `Name: ${val("f-name")}`,
        `Business: ${val("f-biz")}`,
        `Email: ${val("f-email")}`,
        `Work: ${val("f-type")}`,
        "",
        val("f-msg")
      ].join("\n");
      byId("result").hidden = false;
      byId("resultText").textContent = CONTACT.email ? `To: ${CONTACT.email}\nSubject: ${subject}\n\n${body}` : `Subject: ${subject}\n\n${body}`;
      if (CONTACT.email) {
        byId("resultNote").textContent = `Your email app should open with this message, ready to send. If it didn't, copy the message and send it to ${CONTACT.email}.`;
        window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      } else {
        byId("resultNote").textContent = "Enquiries are not open yet, so nothing has been sent.";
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

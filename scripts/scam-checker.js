// Scam checker: the user ticks warning signs; the guidance updates live.
// evaluateScamChecker is a pure function so the logic is unit-tested directly.

const RESULTS = {
  none: {
    level: "none",
    title: "No warning signs checked",
    text:
      "No obvious warning signs detected. That's good news — but always trust your gut. " +
      "If something felt wrong or pressured, call your bank or a family member before doing " +
      "anything. Scammers are sophisticated; one warning sign is one too many.",
  },
  caution: {
    level: "caution",
    title: "One warning sign",
    text:
      "One warning sign is serious. Do not send money, click any links, or share personal " +
      "information. Hang up or close the email. Then call a family member or your bank directly — " +
      "use the number on the back of your card, not a number the caller gave you.",
  },
  alert: {
    level: "alert",
    title: "Multiple warning signs",
    text:
      "Multiple warning signs. This is almost certainly a scam. Hang up immediately or close the " +
      "email or text without responding. If you have already sent money or shared information, call " +
      "your bank right now. Use the phone number on the back of your card. Then call a family member " +
      "for support. This is not your fault — scammers are professionals.",
  },
};

/**
 * Map a count of checked warning signs to a guidance result.
 * 0 -> reassuring, 1 -> caution, 2+ -> strong warning.
 */
export function evaluateScamChecker(count) {
  const n = Number(count) || 0;
  if (n <= 0) return RESULTS.none;
  if (n === 1) return RESULTS.caution;
  return RESULTS.alert;
}

const ICONS = {
  none: '<circle cx="12" cy="12" r="9"></circle><path d="M12 8v4m0 4h.01" stroke-linecap="round"></path>',
  caution:
    '<path d="M12 3 2 20h20L12 3z" stroke-linejoin="round"></path><path d="M12 10v4m0 3h.01" stroke-linecap="round"></path>',
  alert:
    '<path d="M12 3 2 20h20L12 3z" stroke-linejoin="round"></path><path d="M12 10v4m0 3h.01" stroke-linecap="round"></path>',
};

export function initScamChecker(root = document) {
  const form = root.querySelector("[data-scam-checker]");
  if (!form) return;
  const checkboxes = Array.from(form.querySelectorAll("[data-sign]"));
  const result = form.querySelector("[data-result]");
  const title = form.querySelector("[data-result-title]");
  const text = form.querySelector("[data-result-text]");
  const icon = form.querySelector(".result__icon");
  if (!result || !title || !text) return;

  function update() {
    const count = checkboxes.filter((c) => c.checked).length;
    const r = evaluateScamChecker(count);
    result.setAttribute("data-level", r.level);
    title.textContent = r.title;
    text.textContent = r.text;
    if (icon) icon.innerHTML = ICONS[r.level];
  }

  checkboxes.forEach((c) => c.addEventListener("change", update));
  update();
}

import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const html = readFileSync(resolve(process.cwd(), "index.html"), "utf8");

describe("content completeness (maps to the deliverables checklist)", () => {
  it("includes the founding story (Alex + grandma) and mission voice", () => {
    expect(html).toMatch(/Alex/);
    expect(html).toMatch(/wildfire evacuation/i);
    expect(html).toMatch(/grandmother/i);
    expect(html).toMatch(/high school (students|volunteers)/i);
    expect(html).toMatch(/not IT professionals/i);
  });

  it("shows all four impact numbers", () => {
    expect(html).toMatch(/1,000\+/);
    expect(html).toMatch(/15\+/);
    expect(html).toMatch(/10\+/);
    expect(html).toMatch(/50\+/);
  });

  it("renders the full safety motto", () => {
    for (const word of ["Stop", "Ask", "Hang up", "Never give", "Think family"]) {
      expect(html).toContain(word);
    }
  });

  it("renders the post-scam sequence STOP → CALL → REPORT → GET HELP", () => {
    expect(html).toMatch(/reportfraud\.ftc\.gov/);
    expect(html).toMatch(/1-877-382-4357/);
    expect(html).toMatch(/number on the back of your card/i);
  });

  it("covers all four email red flags", () => {
    expect(html).toMatch(/don't know the sender/i);
    expect(html).toMatch(/undisclosed recipients/i);
    expect(html).toMatch(/scary or urgent/i);
    expect(html).toMatch(/click here/i);
  });

  it("includes all three emergency alert guides", () => {
    expect(html).toMatch(/sacramento-alert\.org/i);
    expect(html).toMatch(/myaccount\.smud\.org/i);
    expect(html).toMatch(/Watch Duty/);
    expect(html).toMatch(/Caldor Fire/);
  });

  it("includes the stay-connected platforms and telehealth", () => {
    for (const t of ["FaceTime", "WhatsApp", "Zoom", "Telehealth"]) {
      expect(html).toContain(t);
    }
  });

  it("has all ten scam-checker warning signs", () => {
    const count = (html.match(/data-sign/g) || []).length;
    expect(count).toBe(10);
    expect(html).toMatch(/gift cards/i);
    expect(html).toMatch(/Medicare number/i);
    expect(html).toMatch(/Dear Customer/i);
  });

  it("has the four email-trainer hotspots and completion message", () => {
    for (const id of ["sender", "subject", "bcc", "link"]) {
      expect(html).toContain(`data-hotspot="${id}"`);
    }
    expect(html).toMatch(/found all 4 warning signs/i);
  });

  it("includes the data breach and Do Not Call guides", () => {
    expect(html).toMatch(/haveibeenpwned\.com/);
    expect(html).toMatch(/two-step (login|verification)/i);
    expect(html).toMatch(/donotcall\.gov/);
    expect(html).toMatch(/1-888-382-1222/);
  });

  it("lists all five workshops and a correct Request a Workshop link", () => {
    for (const place of [
      "Roseville",
      "Folsom",
      "El Dorado Hills",
      "Granite Bay",
      "Lincoln Hills",
    ]) {
      expect(html).toContain(place);
    }
    expect(html).toContain("mailto:tech4silvers@gmail.com?subject=Workshop%20Request");
  });

  it("includes the printable cheat sheet content", () => {
    expect(html).toMatch(/Cut out and keep by your phone/i);
    expect(html).toMatch(/Gift cards = scam/i);
    expect(html).toContain("print-cheatsheet");
  });

  it("opens external links safely", () => {
    // Every target=_blank must carry rel=noopener noreferrer.
    const blanks = html.match(/target="_blank"[^>]*>/g) || [];
    expect(blanks.length).toBeGreaterThan(0);
    const matches = html.match(/target="_blank" rel="noopener noreferrer"/g) || [];
    expect(matches.length).toBe(blanks.length);
  });
});

describe("accessibility structure", () => {
  it("has exactly one <h1>", () => {
    expect((html.match(/<h1[\s>]/g) || []).length).toBe(1);
  });

  it("has a skip link to #main-content", () => {
    expect(html).toMatch(/class="skip-link" href="#main-content"/);
    expect(html).toMatch(/id="main-content"/);
  });

  it("declares a language and a page title", () => {
    expect(html).toMatch(/<html lang="en">/);
    expect(html).toMatch(/<title>[^<]+<\/title>/);
  });

  it("labels the dynamic scam-checker result with aria-live", () => {
    expect(html).toMatch(/data-result[^>]*aria-live="polite"/);
  });

  it("gives icon-only controls accessible labels", () => {
    expect(html).toMatch(/data-theme-toggle[^>]*aria-label=/);
    expect(html).toMatch(/data-nav-toggle[^>]*aria-expanded=/);
  });
});

describe("founders and personalization", () => {
  it("credits the founders by name", () => {
    expect(html).toMatch(/Pranil and Naman Raichura/);
  });

  it("names the school the project came from", () => {
    expect(html).toMatch(/Granite Bay High School/);
  });

  it("states the mission in the site's voice (seniors/older adults, not 'the elderly')", () => {
    expect(html).toMatch(/help older adults feel/i);
    expect(html).not.toMatch(/\bthe elderly\b/i);
  });
});

describe("image quality and performance", () => {
  const imgs = html.match(/<img\b[^>]*>/g) || [];

  it("ships several real workshop photos", () => {
    expect(imgs.length).toBeGreaterThanOrEqual(4);
  });

  it("every image has descriptive alt text and explicit dimensions", () => {
    for (const img of imgs) {
      expect(img, img).toMatch(/\salt="[^"]+"/); // non-empty alt
      expect(img, img).toMatch(/\swidth="\d+"/);
      expect(img, img).toMatch(/\sheight="\d+"/);
      expect(img, img).toMatch(/\sdecoding="async"/);
      expect(img, img).toMatch(/\sloading="(lazy|eager)"/);
    }
  });

  it("lazy-loads everything except the single above-the-fold hero image", () => {
    const eager = imgs.filter((i) => /loading="eager"/.test(i));
    expect(eager.length).toBe(1);
    expect(eager[0]).toMatch(/fetchpriority="high"/);
  });
});

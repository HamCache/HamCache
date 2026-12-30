export const ORIGIN = "https://www.hamcache.work";
export const GITHUB = "https://github.com/HamCache";

export type Locale = "en" | "th";

type Fact = { term: string; detail: string };

type ProjectText = {
  status: string;
  summary: string;
  facts: Fact[];
  docsLabel: string;
  sourceLabel: string;
};

type Step = { title: string; text: string; planned: boolean };

type Question = { question: string; answer: string };

export type Content = {
  locale: Locale;
  path: string;
  ogLocale: string;
  languageName: string;
  title: string;
  description: string;
  socialImage: string;
  skip: string;
  theme: { toDark: string; toLight: string };
  nav: { label: string; projects: string; questions: string };
  hero: { heading: string; intro: string; projects: string; github: string };
  projectsHeading: string;
  axumAutodoc: ProjectText & { codeCaption: string; copy: string; copied: string; copyFailed: string };
  pirap: ProjectText & { imageAlt: string; imageCaption: string };
  together: { heading: string; lead: string; steps: Step[] };
  questionsHeading: string;
  questions: [Question, ...Question[]];
};

export const AXUM_AUTODOC = {
  name: "axum-autodoc",
  url: "https://axum-autodoc.hamcache.work/",
  source: `${GITHUB}/axum-autodoc`,
  package: "https://crates.io/crates/axum-autodoc",
  install: "cargo add axum-autodoc schemars",
  code: `async fn get_user(Path(id): Path<u32>) -> Json<User> {
    Json(User { id, name: "Ann" })
}

let app = ApiRouter::new()
    .get("/users/{id}", get_user)
    .finish(());`,
} as const;

export const PIRAP = {
  name: "Pirap",
  url: "https://pirap.hamcache.work/",
  source: `${GITHUB}/Pirap`,
} as const;

const en: Content = {
  locale: "en",
  path: "/",
  ogLocale: "en_US",
  languageName: "English",
  title: "HamCache: tools for building and testing APIs",
  description:
    "HamCache makes axum-autodoc, a Rust crate that writes OpenAPI docs from plain axum handlers, and Pirap, an API client for macOS in development.",
  socialImage: "/images/social-en.png",
  skip: "Skip to content",
  theme: { toDark: "Switch to the dark theme", toLight: "Switch to the light theme" },
  nav: { label: "Main", projects: "Projects", questions: "Questions" },
  hero: {
    heading: "Tools for building and testing APIs",
    intro:
      "HamCache makes two public projects: axum-autodoc, a Rust crate that writes OpenAPI docs from plain axum handlers, and Pirap, an API client for macOS that is still in development.",
    projects: "See the projects",
    github: "HamCache on GitHub",
  },
  projectsHeading: "Projects",
  axumAutodoc: {
    status: "Published on crates.io",
    summary:
      "Write plain axum handlers. axum-autodoc reads their signatures and serves an OpenAPI 3.2 document, a Scalar or Swagger UI page and a typed TypeScript client.",
    facts: [
      { term: "Type", detail: "Rust crate" },
      { term: "Needs", detail: "axum 0.8.4 or later 0.8" },
      { term: "Licence", detail: "MIT or Apache-2.0" },
    ],
    docsLabel: "axum-autodoc documentation",
    sourceLabel: "axum-autodoc source",
    codeCaption: "No annotations. Run the app and open `/openapi` to read the docs.",
    copy: "Copy",
    copied: "Copied to the clipboard.",
    copyFailed: "Could not copy. Select the command and copy it by hand.",
  },
  pirap: {
    status: "In development, no download yet",
    summary:
      "An API client for macOS, designed to keep requests, flows and load tests as files in a folder you choose, so you can commit them to git with your code.",
    facts: [
      { term: "Type", detail: "Desktop app, planned in Rust" },
      { term: "Platform", detail: "macOS" },
      { term: "Licence", detail: "Not decided yet" },
    ],
    docsLabel: "Pirap documentation",
    sourceLabel: "Pirap source",
    imageAlt: "Pirap's Request screen, with a script editor on the left and a 201 Created response on the right",
    imageCaption: "Design draft of the Request screen.",
  },
  together: {
    heading: "How they work together",
    lead: "Pirap is designed to import the OpenAPI document that axum-autodoc serves.",
    steps: [
      { title: "Write the API", text: "Your axum handlers stay plain async functions.", planned: false },
      { title: "Get the document", text: "axum-autodoc serves it at `/openapi/json`.", planned: false },
      {
        title: "Call and test it",
        text: "Pirap will import the document and call the API. This step is designed, not built.",
        planned: true,
      },
    ],
  },
  questionsHeading: "Questions",
  questions: [
    {
      question: "What is HamCache?",
      answer:
        "HamCache is a GitHub organization that makes developer tools for APIs. Its two public projects are axum-autodoc, a Rust crate, and Pirap, an API client for macOS that is in development.",
    },
    {
      question: "What does axum-autodoc do?",
      answer:
        "axum-autodoc generates OpenAPI documentation for axum, the Rust web framework. It reads plain handler signatures, so no handler needs an annotation, and it also writes a typed TypeScript client.",
    },
    {
      question: "How do I install axum-autodoc?",
      answer:
        "Run `cargo add axum-autodoc schemars` in a project that uses axum 0.8.4 or later in the 0.8 series and Rust 1.89 or later.",
    },
    {
      question: "Can I download Pirap today?",
      answer:
        "No. The design is agreed and the app is not built yet. Versions will be DMG files on GitHub Releases, and the Pirap documentation lists the phases.",
    },
    {
      question: "Are the projects free to use?",
      answer:
        "axum-autodoc is free under the MIT or Apache-2.0 licence, whichever you choose. Pirap's repository is public on GitHub, but its licence is not decided yet.",
    },
    {
      question: "Where do I report a bug or ask for a feature?",
      answer: "Open an issue in the project's repository on GitHub, under github.com/HamCache.",
    },
  ],
};

const th: Content = {
  locale: "th",
  path: "/th/",
  ogLocale: "th_TH",
  languageName: "ภาษาไทย",
  title: "HamCache: เครื่องมือสำหรับสร้างและทดสอบ API",
  description:
    "HamCache ทำ axum-autodoc ซึ่งเป็น Rust crate ที่สร้างเอกสาร OpenAPI จาก axum handler ธรรมดา และ Pirap แอป API client สำหรับ macOS ที่กำลังพัฒนา",
  socialImage: "/images/social-th.png",
  skip: "ข้ามไปที่เนื้อหา",
  theme: { toDark: "เปลี่ยนเป็นธีมมืด", toLight: "เปลี่ยนเป็นธีมสว่าง" },
  nav: { label: "เมนูหลัก", projects: "โปรเจกต์", questions: "คำถาม" },
  hero: {
    heading: "เครื่องมือสำหรับสร้างและทดสอบ API",
    intro:
      "HamCache มีโปรเจกต์สาธารณะสองตัว ตัวแรกคือ axum-autodoc เป็น Rust crate ที่สร้างเอกสาร OpenAPI จาก axum handler ธรรมดา ตัวที่สองคือ Pirap แอป API client สำหรับ macOS ที่กำลังพัฒนา",
    projects: "ดูโปรเจกต์",
    github: "HamCache บน GitHub",
  },
  projectsHeading: "โปรเจกต์",
  axumAutodoc: {
    status: "เผยแพร่แล้วบน crates.io",
    summary:
      "เขียน axum handler ตามปกติ แล้ว axum-autodoc จะอ่าน signature เพื่อสร้างเอกสาร OpenAPI 3.2, หน้า Scalar หรือ Swagger UI และ TypeScript client แบบมี type",
    facts: [
      { term: "ประเภท", detail: "Rust crate" },
      { term: "ใช้กับ", detail: "axum 0.8.4 ขึ้นไปในสาย 0.8" },
      { term: "สัญญาอนุญาต", detail: "MIT หรือ Apache-2.0" },
    ],
    docsLabel: "เอกสาร axum-autodoc",
    sourceLabel: "ซอร์สโค้ด axum-autodoc",
    codeCaption: "ไม่ต้องใส่ annotation รันแอปแล้วเปิด `/openapi` เพื่ออ่านเอกสาร",
    copy: "คัดลอก",
    copied: "คัดลอกแล้ว",
    copyFailed: "คัดลอกไม่ได้ ให้เลือกคำสั่งแล้วคัดลอกเอง",
  },
  pirap: {
    status: "กำลังพัฒนา ยังดาวน์โหลดไม่ได้",
    summary:
      "แอป API client สำหรับ macOS ที่ออกแบบให้เก็บ request, flow และ load test เป็นไฟล์ในโฟลเดอร์ที่คุณเลือก จึง commit ไว้ใน git คู่กับโค้ดได้",
    facts: [
      { term: "ประเภท", detail: "แอปเดสก์ท็อป วางแผนเขียนด้วย Rust" },
      { term: "แพลตฟอร์ม", detail: "macOS" },
      { term: "สัญญาอนุญาต", detail: "ยังไม่ได้กำหนด" },
    ],
    docsLabel: "เอกสาร Pirap",
    sourceLabel: "ซอร์สโค้ด Pirap",
    imageAlt: "หน้าจอ Request ของ Pirap มีช่องเขียนสคริปต์อยู่ด้านซ้าย และผลตอบกลับ 201 Created อยู่ด้านขวา",
    imageCaption: "ภาพร่างของหน้าจอ Request",
  },
  together: {
    heading: "สองตัวนี้ใช้ด้วยกันอย่างไร",
    lead: "Pirap ออกแบบมาให้นำเข้าเอกสาร OpenAPI ที่ axum-autodoc เปิดให้อ่าน",
    steps: [
      { title: "เขียน API", text: "axum handler ยังเป็น async function ธรรมดา", planned: false },
      { title: "ได้เอกสาร", text: "axum-autodoc เปิดให้อ่านที่ `/openapi/json`", planned: false },
      {
        title: "เรียกและทดสอบ",
        text: "Pirap จะนำเข้าเอกสารแล้วเรียก API ขั้นนี้ออกแบบแล้วแต่ยังไม่ได้สร้าง",
        planned: true,
      },
    ],
  },
  questionsHeading: "คำถาม",
  questions: [
    {
      question: "HamCache คืออะไร",
      answer:
        "HamCache คือองค์กรบน GitHub ที่ทำเครื่องมือเกี่ยวกับ API สำหรับนักพัฒนา มีโปรเจกต์สาธารณะสองตัวคือ axum-autodoc ซึ่งเป็น Rust crate และ Pirap แอป API client สำหรับ macOS ที่กำลังพัฒนา",
    },
    {
      question: "axum-autodoc ทำอะไร",
      answer:
        "axum-autodoc สร้างเอกสาร OpenAPI ให้ axum ซึ่งเป็น web framework ของ Rust โดยอ่านจาก signature ของ handler จึงไม่ต้องใส่ annotation และยังสร้าง TypeScript client แบบมี type ให้ด้วย",
    },
    {
      question: "ติดตั้ง axum-autodoc อย่างไร",
      answer:
        "รัน `cargo add axum-autodoc schemars` ในโปรเจกต์ที่ใช้ axum 0.8.4 ขึ้นไปในสาย 0.8 และ Rust 1.89 ขึ้นไป",
    },
    {
      question: "ดาวน์โหลด Pirap ได้หรือยัง",
      answer:
        "ยังไม่ได้ ตกลงแบบแล้วแต่ยังไม่ได้สร้างแอป แต่ละรุ่นจะเป็นไฟล์ DMG บน GitHub Releases และดูลำดับการสร้างได้ในเอกสารของ Pirap",
    },
    {
      question: "ใช้สองโปรเจกต์นี้ฟรีไหม",
      answer:
        "axum-autodoc ใช้ฟรีภายใต้สัญญาอนุญาต MIT หรือ Apache-2.0 เลือกได้ตามต้องการ ส่วน Pirap เปิด repository ให้ดูบน GitHub แต่ยังไม่ได้กำหนดสัญญาอนุญาต",
    },
    {
      question: "แจ้งบั๊กหรือขอฟีเจอร์ได้ที่ไหน",
      answer: "เปิด issue ใน repository ของโปรเจกต์นั้นบน GitHub ที่ github.com/HamCache",
    },
  ],
};

export const PAGES: readonly [Content, ...Content[]] = [en, th];

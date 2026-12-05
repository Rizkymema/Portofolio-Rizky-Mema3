// Logo alat di public/icons (diambil dari Iconify: koleksi "logos", devicon, selfhst).
// `tint` = warna merek untuk nuansa ubin ikon. Logo milik masing-masing pemegang merek.
export type Tool = { label: string; file: string; tint: string };

export const tools: Record<string, Tool> = {
  react: { label: "React", file: "react.svg", tint: "#61dafb" },
  nextjs: { label: "Next.js", file: "nextjs-icon.svg", tint: "#ffffff" },
  typescript: { label: "TypeScript", file: "typescript-icon.svg", tint: "#3178c6" },
  javascript: { label: "JavaScript", file: "javascript.svg", tint: "#f7df1e" },
  python: { label: "Python", file: "python.svg", tint: "#3776ab" },
  tensorflow: { label: "TensorFlow", file: "tensorflow.svg", tint: "#ff6f00" },
  keras: { label: "Keras", file: "keras.svg", tint: "#d00000" },
  pytorch: { label: "PyTorch", file: "pytorch-icon.svg", tint: "#ee4c2c" },
  opencv: { label: "OpenCV", file: "opencv.svg", tint: "#5c3ee8" },
  yolo: { label: "YOLO", file: "yolo.svg", tint: "#4c6fff" },
  langchain: { label: "LangChain", file: "langchain-icon.svg", tint: "#7fc8ff" },
  openai: { label: "OpenAI API", file: "openai-icon.svg", tint: "#ffffff" },
  chatgpt: { label: "ChatGPT", file: "chatgpt.svg", tint: "#10a37f" },
  claude: { label: "Claude", file: "claude.svg", tint: "#d97757" },
  gemini: { label: "Gemini", file: "gemini.svg", tint: "#8e75b2" },
  nodejs: { label: "Node.js", file: "nodejs-icon.svg", tint: "#5fa04e" },
  express: { label: "Express", file: "express.svg", tint: "#ffffff" },
  fastapi: { label: "FastAPI", file: "fastapi-icon.svg", tint: "#009688" },
  laravel: { label: "Laravel", file: "laravel.svg", tint: "#ff2d20" },
  django: { label: "Django", file: "django-icon.svg", tint: "#44b78b" },
  mysql: { label: "MySQL", file: "mysql-icon.svg", tint: "#4479a1" },
  postgresql: { label: "PostgreSQL", file: "postgresql.svg", tint: "#4169e1" },
  firebase: { label: "Firebase", file: "firebase.svg", tint: "#ffca28" },
  solidity: { label: "Solidity", file: "solidity.svg", tint: "#ffffff" },
  tailwind: { label: "Tailwind CSS", file: "tailwindcss-icon.svg", tint: "#06b6d4" },
  git: { label: "Git", file: "git-icon.svg", tint: "#f03c2e" },
  github: { label: "GitHub", file: "github-icon.svg", tint: "#ffffff" },
  vercel: { label: "Vercel", file: "vercel-icon.svg", tint: "#ffffff" },
  netlify: { label: "Netlify", file: "netlify-icon.svg", tint: "#00c7b7" },
  vscode: { label: "VS Code", file: "visual-studio-code.svg", tint: "#007acc" },
  figma: { label: "Figma", file: "figma.svg", tint: "#f24e1e" },
  photoshop: { label: "Photoshop", file: "adobe-photoshop.svg", tint: "#31a8ff" },
  premiere: { label: "Premiere Pro", file: "adobe-premiere.svg", tint: "#9999ff" },
  capcut: { label: "CapCut", file: "capcut.svg", tint: "#ffffff" },
  canva: { label: "Canva", file: "canva.svg", tint: "#00c4cc" },
};

// Nama teknologi di data proyek -> kunci logo di atas.
const TECH_KEY: Record<string, string> = {
  "Next.js": "nextjs", React: "react", TypeScript: "typescript", "OpenAI API": "openai", Tailwind: "tailwind",
  Python: "python", FastAPI: "fastapi", Django: "django", PostgreSQL: "postgresql", Laravel: "laravel",
  MySQL: "mysql", "Node.js": "nodejs", LangChain: "langchain", YOLOv8: "yolo", OpenCV: "opencv",
  TensorFlow: "tensorflow", Keras: "keras", Solidity: "solidity", Figma: "figma", "Web3.js": "solidity",
  PyTorch: "pytorch", Express: "express", "Claude API": "claude",
};

/** Kunci logo (unik, yang ada filenya) untuk daftar teknologi sebuah proyek. */
export function techKeys(tech: string[], max = 99) {
  return tech
    .map((t) => TECH_KEY[t])
    .filter((k, i, a) => k && tools[k] && a.indexOf(k) === i)
    .slice(0, max);
}

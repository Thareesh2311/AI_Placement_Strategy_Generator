const skillDictionary = {
  HTML: ["html", "html5"],
  CSS: ["css", "css3"],
  JavaScript: ["javascript", "java script", "js"],
  TypeScript: ["typescript"],
  React: ["react", "reactjs", "react.js"],
  "Node.js": ["node.js", "nodejs", "node js"],
  "Express.js": ["express", "express.js", "expressjs"],
  MongoDB: ["mongodb", "mongo db"],
  SQL: ["sql", "structured query language"],
  MySQL: ["mysql"],
  PostgreSQL: ["postgresql", "postgres"],
  Git: ["git"],
  GitHub: ["github"],

  "REST APIs": [
    "rest api",
    "rest apis",
    "restful api",
    "restful apis",
    "restful services",
  ],

  Authentication: [
    "authentication",
    "jwt",
    "json web token",
    "json web tokens",
    "oauth",
    "oauth2",
  ],

  "Responsive Design": [
    "responsive design",
    "responsive web design",
    "responsive layouts",
    "responsive websites",
    "responsive ui",
  ],

  Python: ["python", "python3"],
  Java: ["java"],
  "Spring Boot": ["spring boot", "springboot"],
  Hibernate: ["hibernate"],
  JPA: ["jpa", "java persistence api", "jakarta persistence"],
  Maven: ["maven"],
  JUnit: ["junit", "junit5"],

  OOP: [
    "oop",
    "oops",
    "object oriented programming",
    "object-oriented programming",
  ],

  "Data Structures": ["data structures", "data structure", "dsa"],
  Algorithms: ["algorithms", "algorithm", "dsa"],

  NumPy: ["numpy"],
  Pandas: ["pandas"],
  Statistics: ["statistics", "statistical analysis"],
  Probability: ["probability", "probability theory"],
  "Linear Algebra": ["linear algebra"],
  "Data Cleaning": [
    "data cleaning",
    "data cleansing",
    "data preprocessing",
    "data pre-processing",
  ],
  "Exploratory Data Analysis": [
    "exploratory data analysis",
    "eda",
  ],
  "Data Visualization": [
    "data visualization",
    "data visualisation",
    "visualizing data",
  ],
  Matplotlib: ["matplotlib"],
  Seaborn: ["seaborn"],
  Excel: ["excel", "microsoft excel", "ms excel"],
  "Power BI": ["power bi", "powerbi"],
  Tableau: ["tableau"],

  "Machine Learning": ["machine learning", "ml"],
  "Deep Learning": ["deep learning"],
  "Scikit-learn": ["scikit-learn", "scikit learn", "sklearn"],
  TensorFlow: ["tensorflow", "tensor flow"],
  PyTorch: ["pytorch", "py torch"],
  "Feature Engineering": ["feature engineering"],
  "Model Evaluation": [
    "model evaluation",
    "cross validation",
    "cross-validation",
  ],
  NLP: ["nlp", "natural language processing"],
  "Computer Vision": ["computer vision"],
  "Generative AI": ["generative ai", "genai", "gen ai"],
  LLMs: [
    "llm",
    "llms",
    "large language model",
    "large language models",
  ],
  "Prompt Engineering": ["prompt engineering"],
  RAG: [
    "rag",
    "retrieval augmented generation",
    "retrieval-augmented generation",
  ],
  Embeddings: ["embeddings", "embedding", "vector embeddings"],
  "Vector Databases": [
    "vector database",
    "vector databases",
    "chromadb",
    "chroma db",
    "pinecone",
    "weaviate",
    "qdrant",
  ],
  LangChain: ["langchain"],
  FastAPI: ["fastapi", "fast api"],
  Docker: ["docker"],
};

// These are editable starter tracks for this project.
// They are not universal requirements for every employer.
const roles = [
  {
    id: "frontend",
    name: "Frontend Developer",
    requiredSkills: [
      "HTML", "CSS", "JavaScript", "React",
      "Git", "REST APIs", "Responsive Design",
    ],
  },
  {
    id: "backend",
    name: "Backend Developer",
    requiredSkills: [
      "JavaScript", "Node.js", "Express.js", "MongoDB",
      "Git", "REST APIs", "Authentication",
    ],
  },
  {
    id: "fullstack",
    name: "Full-Stack Developer",
    requiredSkills: [
      "HTML", "CSS", "JavaScript", "React", "Node.js",
      "Express.js", "MongoDB", "Git", "REST APIs",
      "Authentication", "Responsive Design",
    ],
  },
  {
    id: "data-scientist",
    name: "Data Scientist",
    requiredSkills: [
      "Python", "SQL", "Pandas", "NumPy", "Statistics",
      "Probability", "Exploratory Data Analysis",
      "Data Visualization", "Machine Learning",
      "Scikit-learn", "Model Evaluation",
    ],
  },
  {
    id: "aiml-engineer",
    name: "AI/ML Engineer",
    requiredSkills: [
      "Python", "NumPy", "Pandas", "Linear Algebra",
      "Machine Learning", "Deep Learning", "Scikit-learn",
      "PyTorch", "Feature Engineering", "Model Evaluation",
      "Git", "Docker",
    ],
  },
  {
    id: "data-analyst",
    name: "Data Analyst",
    requiredSkills: [
      "SQL", "Excel", "Python", "Pandas", "Statistics",
      "Data Cleaning", "Exploratory Data Analysis",
      "Data Visualization", "Power BI",
    ],
  },
  {
    id: "ai-engineer",
    name: "AI Engineer",
    requiredSkills: [
      "Python", "Generative AI", "LLMs", "Prompt Engineering",
      "RAG", "Embeddings", "Vector Databases",
      "FastAPI", "REST APIs", "Git", "Docker",
    ],
  },
  {
    id: "java-developer",
    name: "Java Developer",
    requiredSkills: [
      "Java", "OOP", "Data Structures", "Spring Boot",
      "SQL", "JPA", "REST APIs", "Git", "Maven", "JUnit",
    ],
  },
];

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function detectSkills(text) {
  const normalized = text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/\s+/g, " ");

  return Object.entries(skillDictionary)
    .filter(([, aliases]) =>
      aliases.some((alias) =>
        new RegExp(
          `(^|[^a-z0-9_])${escapeRegex(alias)}(?=$|[^a-z0-9_])`,
          "i"
        ).test(normalized)
      )
    )
    .map(([skill]) => skill);
}

function analyzeSkills(text, role) {
  const detectedSkills = detectSkills(text);
  const detected = new Set(detectedSkills);
  const required = new Set(role.requiredSkills);

  const matchedSkills = role.requiredSkills.filter(
    (skill) => detected.has(skill)
  );

  const missingSkills = role.requiredSkills.filter(
    (skill) => !detected.has(skill)
  );

  const additionalSkills = detectedSkills.filter(
    (skill) => !required.has(skill)
  );

  return {
    roleId: role.id,
    roleName: role.name,
    requiredSkills: role.requiredSkills,
    detectedSkills,
    matchedSkills,
    missingSkills,
    additionalSkills,
    coveragePercentage: Math.round(
      (matchedSkills.length / role.requiredSkills.length) * 100
    ),
  };
}

module.exports = { roles, analyzeSkills };
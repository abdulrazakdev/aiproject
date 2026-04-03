import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Clean existing data
  await prisma.notification.deleteMany();
  await prisma.postVote.deleteMany();
  await prisma.discussionReply.deleteMany();
  await prisma.discussionPost.deleteMany();
  await prisma.quizAttempt.deleteMany();
  await prisma.question.deleteMany();
  await prisma.quiz.deleteMany();
  await prisma.assignmentSubmission.deleteMany();
  await prisma.assignment.deleteMany();
  await prisma.bookmark.deleteMany();
  await prisma.note.deleteMany();
  await prisma.lessonProgress.deleteMany();
  await prisma.resource.deleteMany();
  await prisma.lesson.deleteMany();
  await prisma.module.deleteMany();
  await prisma.review.deleteMany();
  await prisma.certificate.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.payout.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.enrollment.deleteMany();
  await prisma.course.deleteMany();
  await prisma.category.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.user.deleteMany();

  const hashedPassword = await bcrypt.hash("password123", 10);

  // Create Users
  const admin = await prisma.user.create({
    data: {
      name: "Admin User",
      email: "admin@neolearn.com",
      password: hashedPassword,
      role: "ADMIN",
      bio: "Platform administrator",
      headline: "NeoLearn Administrator",
      emailVerified: new Date(),
    },
  });

  const instructor1 = await prisma.user.create({
    data: {
      name: "Dr. Sarah Johnson",
      email: "sarah@neolearn.com",
      password: hashedPassword,
      role: "INSTRUCTOR",
      bio: "Full-stack developer with 15+ years of experience. Former Google engineer and Stanford CS lecturer. Passionate about making complex topics simple.",
      headline: "Senior Software Engineer & Educator",
      website: "https://sarahjohnson.dev",
      emailVerified: new Date(),
    },
  });

  const instructor2 = await prisma.user.create({
    data: {
      name: "Prof. Michael Chen",
      email: "michael@neolearn.com",
      password: hashedPassword,
      role: "INSTRUCTOR",
      bio: "Data scientist at Meta. PhD in Machine Learning from MIT. Published 50+ research papers. Teaching data science for over a decade.",
      headline: "Data Science Lead & ML Researcher",
      emailVerified: new Date(),
    },
  });

  const instructor3 = await prisma.user.create({
    data: {
      name: "Emily Rodriguez",
      email: "emily@neolearn.com",
      password: hashedPassword,
      role: "INSTRUCTOR",
      bio: "Award-winning UX designer. Former design lead at Apple. Author of 'Design Thinking in Practice'. Helping thousands learn design.",
      headline: "UX/UI Design Expert",
      emailVerified: new Date(),
    },
  });

  const student1 = await prisma.user.create({
    data: {
      name: "Alex Thompson",
      email: "alex@student.com",
      password: hashedPassword,
      role: "STUDENT",
      bio: "Aspiring full-stack developer",
      headline: "Computer Science Student",
      emailVerified: new Date(),
    },
  });

  const student2 = await prisma.user.create({
    data: {
      name: "Maria Garcia",
      email: "maria@student.com",
      password: hashedPassword,
      role: "STUDENT",
      bio: "Career changer learning to code",
      emailVerified: new Date(),
    },
  });

  const student3 = await prisma.user.create({
    data: {
      name: "James Wilson",
      email: "james@student.com",
      password: hashedPassword,
      role: "STUDENT",
      emailVerified: new Date(),
    },
  });

  // Create Categories
  const categories = await Promise.all([
    prisma.category.create({ data: { name: "Programming", slug: "programming", icon: "Code" } }),
    prisma.category.create({ data: { name: "Data Science", slug: "data-science", icon: "BarChart" } }),
    prisma.category.create({ data: { name: "Design", slug: "design", icon: "Palette" } }),
    prisma.category.create({ data: { name: "Business", slug: "business", icon: "Briefcase" } }),
    prisma.category.create({ data: { name: "Marketing", slug: "marketing", icon: "Megaphone" } }),
    prisma.category.create({ data: { name: "Photography", slug: "photography", icon: "Camera" } }),
    prisma.category.create({ data: { name: "Music", slug: "music", icon: "Music" } }),
    prisma.category.create({ data: { name: "Health & Fitness", slug: "health-fitness", icon: "Heart" } }),
  ]);

  // Sub-categories
  await Promise.all([
    prisma.category.create({ data: { name: "Web Development", slug: "web-development", parentId: categories[0].id } }),
    prisma.category.create({ data: { name: "Mobile Development", slug: "mobile-development", parentId: categories[0].id } }),
    prisma.category.create({ data: { name: "Python", slug: "python", parentId: categories[0].id } }),
    prisma.category.create({ data: { name: "Machine Learning", slug: "machine-learning", parentId: categories[1].id } }),
    prisma.category.create({ data: { name: "UI/UX Design", slug: "ui-ux-design", parentId: categories[2].id } }),
  ]);

  // Create Courses
  const course1 = await prisma.course.create({
    data: {
      title: "The Complete Web Development Bootcamp 2024",
      slug: "complete-web-development-bootcamp-2024",
      description: "Become a full-stack web developer with just ONE course. HTML, CSS, JavaScript, Node.js, React, PostgreSQL, Web3 and DApps.\n\nThis comprehensive course covers everything you need to become a professional web developer. Starting from the absolute basics, you'll learn HTML5, CSS3, JavaScript ES6+, React 18, Node.js, Express.js, and PostgreSQL. By the end, you'll have built 16+ real-world projects for your portfolio.\n\nWhether you're a complete beginner or looking to brush up your skills, this course has something for everyone.",
      shortDesc: "Become a full-stack web developer. HTML, CSS, JavaScript, React, Node.js & more!",
      price: 89.99,
      discountPrice: 12.99,
      status: "PUBLISHED",
      level: "BEGINNER",
      language: "English",
      featured: true,
      instructorId: instructor1.id,
      categoryId: categories[0].id,
      totalStudents: 15420,
      avgRating: 4.7,
      totalReviews: 3245,
      totalDuration: 3600,
      whatYouLearn: [
        "Build 16+ real-world web development projects",
        "Master HTML5, CSS3, and modern JavaScript",
        "Build full-stack apps with React and Node.js",
        "Work with databases using PostgreSQL and Prisma",
        "Understand authentication and authorization",
        "Deploy applications to production",
        "Learn responsive design and CSS frameworks",
        "Master Git and GitHub for version control",
      ],
      requirements: [
        "No programming experience needed",
        "A computer with internet access",
        "Desire to learn and build things",
      ],
      tags: ["web development", "javascript", "react", "node.js", "html", "css"],
    },
  });

  const course2 = await prisma.course.create({
    data: {
      title: "Machine Learning A-Z: AI, Python & R",
      slug: "machine-learning-az-ai-python-r",
      description: "Learn to create Machine Learning algorithms in Python and R from two Data Science experts. Code templates included.\n\nMaster Machine Learning on Python & R. Make accurate predictions. Powerful analysis. Create robust Machine Learning models. Use Machine Learning for personal purpose. Handle specific topics like Reinforcement Learning, NLP and Deep Learning.",
      shortDesc: "Learn Machine Learning algorithms from scratch with Python and R",
      price: 94.99,
      discountPrice: 14.99,
      status: "PUBLISHED",
      level: "INTERMEDIATE",
      language: "English",
      featured: true,
      instructorId: instructor2.id,
      categoryId: categories[1].id,
      totalStudents: 12350,
      avgRating: 4.5,
      totalReviews: 2890,
      totalDuration: 2700,
      whatYouLearn: [
        "Master Machine Learning on Python & R",
        "Make accurate predictions using ML models",
        "Handle advanced topics like Reinforcement Learning, NLP and Deep Learning",
        "Build an army of powerful ML models for real-world applications",
        "Understand the mathematics behind Machine Learning",
        "Make robust Machine Learning models",
      ],
      requirements: [
        "Basic Python programming knowledge",
        "High school level mathematics",
      ],
      tags: ["machine learning", "python", "data science", "ai", "deep learning"],
    },
  });

  const course3 = await prisma.course.create({
    data: {
      title: "UI/UX Design Masterclass: Design System & Components",
      slug: "ui-ux-design-masterclass",
      description: "Master UI/UX Design with Figma. Learn design systems, components, prototyping, and user research from scratch. Create stunning interfaces.\n\nThis course will teach you everything from the fundamentals of design to advanced techniques used by top tech companies. You'll learn to create design systems, reusable components, responsive designs, and interactive prototypes.",
      shortDesc: "Master UI/UX Design with Figma. Create stunning interfaces from scratch.",
      price: 79.99,
      discountPrice: 11.99,
      status: "PUBLISHED",
      level: "ALL_LEVELS",
      language: "English",
      featured: true,
      instructorId: instructor3.id,
      categoryId: categories[2].id,
      totalStudents: 8930,
      avgRating: 4.8,
      totalReviews: 1567,
      totalDuration: 1800,
      whatYouLearn: [
        "Design professional UI/UX from scratch",
        "Master Figma for design and prototyping",
        "Build complete design systems",
        "Create responsive designs for all devices",
        "Conduct user research and usability testing",
        "Build your design portfolio",
      ],
      requirements: [
        "No design experience needed",
        "A computer with Figma installed (free)",
      ],
      tags: ["ui design", "ux design", "figma", "design system", "prototyping"],
    },
  });

  const course4 = await prisma.course.create({
    data: {
      title: "React - The Complete Guide (incl. Next.js, Redux)",
      slug: "react-complete-guide",
      description: "Dive in and learn React.js from scratch! Learn React, Hooks, Redux, React Router, Next.js, Best Practices and way more!\n\nThis course will take you from zero to hero in React development. You'll learn all the key fundamentals as well as advanced concepts.",
      shortDesc: "Master React.js including Hooks, Redux, React Router, and Next.js",
      price: 84.99,
      discountPrice: 13.99,
      status: "PUBLISHED",
      level: "INTERMEDIATE",
      language: "English",
      featured: false,
      instructorId: instructor1.id,
      categoryId: categories[0].id,
      totalStudents: 9870,
      avgRating: 4.6,
      totalReviews: 2134,
      totalDuration: 2400,
      whatYouLearn: [
        "Build powerful, fast, user-friendly and reactive web apps",
        "Apply for high-paid jobs or work as a freelancer",
        "Learn all about React Hooks and React Components",
        "Master React Router and Redux for state management",
        "Learn Next.js for server-side rendering",
      ],
      requirements: [
        "JavaScript knowledge is required",
        "Basic HTML and CSS knowledge",
      ],
      tags: ["react", "next.js", "redux", "javascript", "web development"],
    },
  });

  const course5 = await prisma.course.create({
    data: {
      title: "Python for Data Science and Machine Learning Bootcamp",
      slug: "python-data-science-ml-bootcamp",
      description: "Learn how to use NumPy, Pandas, Seaborn, Matplotlib, Plotly, Scikit-Learn, Machine Learning, Tensorflow, and more!",
      shortDesc: "Complete Python bootcamp for Data Science and Machine Learning",
      price: 0,
      status: "PUBLISHED",
      level: "BEGINNER",
      language: "English",
      featured: true,
      instructorId: instructor2.id,
      categoryId: categories[1].id,
      totalStudents: 6540,
      avgRating: 4.4,
      totalReviews: 987,
      totalDuration: 1500,
      whatYouLearn: [
        "Use Python for Data Science and Machine Learning",
        "Implement Machine Learning Algorithms",
        "Use NumPy, Pandas, Matplotlib for data analysis",
        "Use Scikit-Learn for Machine Learning Tasks",
      ],
      requirements: [
        "Basic programming concepts",
      ],
      tags: ["python", "data science", "machine learning", "numpy", "pandas"],
    },
  });

  const course6 = await prisma.course.create({
    data: {
      title: "Digital Marketing Masterclass",
      slug: "digital-marketing-masterclass",
      description: "Learn Digital Marketing Strategy, Social Media Marketing, SEO, YouTube, Email, Facebook Marketing, Analytics & More!",
      shortDesc: "Master all aspects of digital marketing from SEO to social media",
      price: 69.99,
      discountPrice: 9.99,
      status: "PUBLISHED",
      level: "BEGINNER",
      language: "English",
      instructorId: instructor3.id,
      categoryId: categories[4].id,
      totalStudents: 4560,
      avgRating: 4.3,
      totalReviews: 654,
      totalDuration: 1200,
      whatYouLearn: [
        "Master Digital Marketing Strategy",
        "Grow a Business Online with SEO",
        "Run Facebook & Instagram Ads",
        "Build an Email Marketing System",
      ],
      requirements: ["No experience needed"],
      tags: ["digital marketing", "seo", "social media", "facebook ads"],
    },
  });

  // Create Modules and Lessons for Course 1
  const modules1 = await Promise.all([
    prisma.module.create({
      data: {
        title: "Introduction to Web Development",
        description: "Get started with the fundamentals of web development",
        position: 1,
        courseId: course1.id,
      },
    }),
    prisma.module.create({
      data: {
        title: "HTML5 Essentials",
        description: "Master HTML5 from scratch",
        position: 2,
        courseId: course1.id,
      },
    }),
    prisma.module.create({
      data: {
        title: "CSS3 & Responsive Design",
        description: "Create beautiful, responsive layouts",
        position: 3,
        courseId: course1.id,
      },
    }),
    prisma.module.create({
      data: {
        title: "JavaScript Fundamentals",
        description: "Master modern JavaScript ES6+",
        position: 4,
        courseId: course1.id,
      },
    }),
    prisma.module.create({
      data: {
        title: "React.js Masterclass",
        description: "Build interactive UIs with React",
        position: 5,
        courseId: course1.id,
      },
    }),
    prisma.module.create({
      data: {
        title: "Node.js & Backend Development",
        description: "Build server-side applications",
        position: 6,
        courseId: course1.id,
      },
    }),
  ]);

  // Lessons for Module 1 - Introduction
  const lessons1 = await Promise.all([
    prisma.lesson.create({
      data: {
        title: "Welcome to the Course",
        description: "Introduction to the course and what you'll learn",
        content: "Welcome to The Complete Web Development Bootcamp! In this course, you'll go from zero to full-stack developer.\n\nHere's what we'll cover:\n- HTML5 & CSS3\n- JavaScript ES6+\n- React.js\n- Node.js & Express\n- PostgreSQL\n- Deployment\n\nLet's get started!",
        videoUrl: "https://sample-videos.com/video321/mp4/720/big_buck_bunny_720p_1mb.mp4",
        duration: 300,
        position: 1,
        isFree: true,
        moduleId: modules1[0].id,
      },
    }),
    prisma.lesson.create({
      data: {
        title: "How the Internet Works",
        description: "Understanding HTTP, DNS, and web protocols",
        content: "The internet is a global network of computers. When you visit a website:\n\n1. Your browser sends a DNS request to find the server IP\n2. It establishes a TCP connection\n3. Sends an HTTP request\n4. The server processes and responds\n5. Your browser renders the HTML/CSS/JS\n\nThis process happens in milliseconds!",
        videoUrl: "https://sample-videos.com/video321/mp4/720/big_buck_bunny_720p_1mb.mp4",
        duration: 450,
        position: 2,
        isFree: true,
        moduleId: modules1[0].id,
      },
    }),
    prisma.lesson.create({
      data: {
        title: "Setting Up Your Development Environment",
        description: "Install VS Code, Node.js, and essential tools",
        content: "Let's set up everything you need:\n\n1. Download Visual Studio Code\n2. Install Node.js LTS\n3. Install Git\n4. Set up your terminal\n5. Install essential VS Code extensions",
        videoUrl: "https://sample-videos.com/video321/mp4/720/big_buck_bunny_720p_1mb.mp4",
        duration: 600,
        position: 3,
        isFree: false,
        moduleId: modules1[0].id,
      },
    }),
  ]);

  // Lessons for Module 2 - HTML
  await Promise.all([
    prisma.lesson.create({
      data: {
        title: "HTML Document Structure",
        description: "Understanding the basic HTML document structure",
        content: "Every HTML document follows this structure:\n\n```html\n<!DOCTYPE html>\n<html>\n<head>\n  <title>Page Title</title>\n</head>\n<body>\n  <!-- Content goes here -->\n</body>\n</html>\n```",
        duration: 400,
        position: 1,
        moduleId: modules1[1].id,
      },
    }),
    prisma.lesson.create({
      data: {
        title: "HTML Elements and Tags",
        description: "Learn about headings, paragraphs, links, images, and more",
        content: "HTML elements are the building blocks of web pages. Common elements include headings (h1-h6), paragraphs (p), links (a), images (img), and many more.",
        duration: 500,
        position: 2,
        moduleId: modules1[1].id,
      },
    }),
    prisma.lesson.create({
      data: {
        title: "HTML Forms and Input",
        description: "Creating interactive forms",
        duration: 450,
        position: 3,
        moduleId: modules1[1].id,
      },
    }),
    prisma.lesson.create({
      data: {
        title: "Semantic HTML5",
        description: "Using semantic elements for better accessibility",
        duration: 350,
        position: 4,
        moduleId: modules1[1].id,
      },
    }),
  ]);

  // Lessons for Module 3 - CSS
  await Promise.all([
    prisma.lesson.create({
      data: { title: "CSS Selectors and Properties", duration: 500, position: 1, moduleId: modules1[2].id },
    }),
    prisma.lesson.create({
      data: { title: "CSS Box Model", duration: 400, position: 2, moduleId: modules1[2].id },
    }),
    prisma.lesson.create({
      data: { title: "Flexbox Layout", duration: 600, position: 3, moduleId: modules1[2].id },
    }),
    prisma.lesson.create({
      data: { title: "CSS Grid", duration: 550, position: 4, moduleId: modules1[2].id },
    }),
    prisma.lesson.create({
      data: { title: "Responsive Design with Media Queries", duration: 450, position: 5, moduleId: modules1[2].id },
    }),
  ]);

  // Lessons for Module 4 - JavaScript
  await Promise.all([
    prisma.lesson.create({
      data: { title: "JavaScript Variables and Data Types", duration: 400, position: 1, moduleId: modules1[3].id },
    }),
    prisma.lesson.create({
      data: { title: "Functions and Scope", duration: 500, position: 2, moduleId: modules1[3].id },
    }),
    prisma.lesson.create({
      data: { title: "Arrays and Objects", duration: 550, position: 3, moduleId: modules1[3].id },
    }),
    prisma.lesson.create({
      data: { title: "DOM Manipulation", duration: 600, position: 4, moduleId: modules1[3].id },
    }),
    prisma.lesson.create({
      data: { title: "Async JavaScript: Promises & Async/Await", duration: 700, position: 5, moduleId: modules1[3].id },
    }),
  ]);

  // Lessons for Module 5 - React
  await Promise.all([
    prisma.lesson.create({
      data: { title: "React Introduction & Setup", duration: 350, position: 1, moduleId: modules1[4].id },
    }),
    prisma.lesson.create({
      data: { title: "Components and JSX", duration: 500, position: 2, moduleId: modules1[4].id },
    }),
    prisma.lesson.create({
      data: { title: "State and Props", duration: 600, position: 3, moduleId: modules1[4].id },
    }),
    prisma.lesson.create({
      data: { title: "React Hooks Deep Dive", duration: 700, position: 4, moduleId: modules1[4].id },
    }),
  ]);

  // Lessons for Module 6 - Node.js
  await Promise.all([
    prisma.lesson.create({
      data: { title: "Node.js Fundamentals", duration: 450, position: 1, moduleId: modules1[5].id },
    }),
    prisma.lesson.create({
      data: { title: "Express.js Framework", duration: 550, position: 2, moduleId: modules1[5].id },
    }),
    prisma.lesson.create({
      data: { title: "REST API Design", duration: 500, position: 3, moduleId: modules1[5].id },
    }),
    prisma.lesson.create({
      data: { title: "Database Integration with Prisma", duration: 600, position: 4, moduleId: modules1[5].id },
    }),
  ]);

  // Modules and Lessons for Course 2
  const mod2_1 = await prisma.module.create({
    data: { title: "Introduction to Machine Learning", position: 1, courseId: course2.id },
  });
  const mod2_2 = await prisma.module.create({
    data: { title: "Regression Models", position: 2, courseId: course2.id },
  });
  const mod2_3 = await prisma.module.create({
    data: { title: "Classification", position: 3, courseId: course2.id },
  });

  await Promise.all([
    prisma.lesson.create({ data: { title: "What is Machine Learning?", duration: 400, position: 1, isFree: true, moduleId: mod2_1.id, content: "Machine Learning is a subset of AI that enables systems to learn and improve from experience." } }),
    prisma.lesson.create({ data: { title: "Types of ML: Supervised vs Unsupervised", duration: 500, position: 2, moduleId: mod2_1.id } }),
    prisma.lesson.create({ data: { title: "Setting up Python & Jupyter", duration: 350, position: 3, moduleId: mod2_1.id } }),
    prisma.lesson.create({ data: { title: "Simple Linear Regression", duration: 600, position: 1, moduleId: mod2_2.id } }),
    prisma.lesson.create({ data: { title: "Multiple Linear Regression", duration: 650, position: 2, moduleId: mod2_2.id } }),
    prisma.lesson.create({ data: { title: "Polynomial Regression", duration: 500, position: 3, moduleId: mod2_2.id } }),
    prisma.lesson.create({ data: { title: "Logistic Regression", duration: 550, position: 1, moduleId: mod2_3.id } }),
    prisma.lesson.create({ data: { title: "K-Nearest Neighbors", duration: 500, position: 2, moduleId: mod2_3.id } }),
    prisma.lesson.create({ data: { title: "Decision Trees & Random Forest", duration: 700, position: 3, moduleId: mod2_3.id } }),
  ]);

  // Modules and Lessons for Course 3
  const mod3_1 = await prisma.module.create({
    data: { title: "Design Fundamentals", position: 1, courseId: course3.id },
  });
  const mod3_2 = await prisma.module.create({
    data: { title: "Figma Mastery", position: 2, courseId: course3.id },
  });

  await Promise.all([
    prisma.lesson.create({ data: { title: "Principles of Visual Design", duration: 400, position: 1, isFree: true, moduleId: mod3_1.id } }),
    prisma.lesson.create({ data: { title: "Color Theory", duration: 350, position: 2, moduleId: mod3_1.id } }),
    prisma.lesson.create({ data: { title: "Typography", duration: 300, position: 3, moduleId: mod3_1.id } }),
    prisma.lesson.create({ data: { title: "Figma Interface Overview", duration: 400, position: 1, moduleId: mod3_2.id } }),
    prisma.lesson.create({ data: { title: "Components & Auto Layout", duration: 500, position: 2, moduleId: mod3_2.id } }),
    prisma.lesson.create({ data: { title: "Building a Design System", duration: 600, position: 3, moduleId: mod3_2.id } }),
  ]);

  // Create Quiz for first lesson
  const quiz = await prisma.quiz.create({
    data: {
      title: "Web Development Basics Quiz",
      description: "Test your understanding of how the internet works",
      passingScore: 70,
      timeLimit: 10,
      lessonId: lessons1[1].id,
    },
  });

  await Promise.all([
    prisma.question.create({
      data: {
        text: "What does HTML stand for?",
        type: "MULTIPLE_CHOICE",
        options: ["Hyper Text Markup Language", "High Tech Modern Language", "Hyper Transfer Markup Language", "Home Tool Markup Language"],
        correctAnswer: "0",
        points: 1,
        position: 1,
        quizId: quiz.id,
        explanation: "HTML stands for Hyper Text Markup Language, the standard markup language for web pages.",
      },
    }),
    prisma.question.create({
      data: {
        text: "HTTP stands for HyperText Transfer Protocol",
        type: "TRUE_FALSE",
        options: ["True", "False"],
        correctAnswer: "True",
        points: 1,
        position: 2,
        quizId: quiz.id,
      },
    }),
    prisma.question.create({
      data: {
        text: "What port does HTTPS use by default?",
        type: "MULTIPLE_CHOICE",
        options: ["80", "443", "8080", "3000"],
        correctAnswer: "1",
        points: 1,
        position: 3,
        quizId: quiz.id,
        explanation: "HTTPS uses port 443 by default, while HTTP uses port 80.",
      },
    }),
    prisma.question.create({
      data: {
        text: "What does DNS do?",
        type: "SHORT_ANSWER",
        options: [],
        correctAnswer: "translates domain names to ip addresses",
        points: 2,
        position: 4,
        quizId: quiz.id,
        explanation: "DNS (Domain Name System) translates human-readable domain names to IP addresses.",
      },
    }),
  ]);

  // Create Assignment
  await prisma.assignment.create({
    data: {
      title: "Build Your First HTML Page",
      description: "Create a personal portfolio HTML page that includes:\n1. A header with your name\n2. An about section\n3. A list of your skills\n4. Contact information\n5. At least one image\n\nSubmit the HTML code as your answer.",
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      maxScore: 100,
      lessonId: lessons1[2].id,
    },
  });

  // Create Enrollments
  const enrollment1 = await prisma.enrollment.create({
    data: { userId: student1.id, courseId: course1.id, progress: 35 },
  });

  const enrollment2 = await prisma.enrollment.create({
    data: { userId: student1.id, courseId: course2.id, progress: 10 },
  });

  await prisma.enrollment.create({
    data: { userId: student2.id, courseId: course1.id, progress: 80 },
  });

  await prisma.enrollment.create({
    data: { userId: student2.id, courseId: course3.id, progress: 100, status: "COMPLETED", completedAt: new Date() },
  });

  await prisma.enrollment.create({
    data: { userId: student3.id, courseId: course5.id, progress: 50 },
  });

  // Lesson Progress
  await Promise.all([
    prisma.lessonProgress.create({
      data: { userId: student1.id, lessonId: lessons1[0].id, completed: true, watchTime: 300, lastPosition: 300, completedAt: new Date() },
    }),
    prisma.lessonProgress.create({
      data: { userId: student1.id, lessonId: lessons1[1].id, completed: true, watchTime: 450, lastPosition: 450, completedAt: new Date() },
    }),
    prisma.lessonProgress.create({
      data: { userId: student1.id, lessonId: lessons1[2].id, completed: false, watchTime: 180, lastPosition: 180 },
    }),
  ]);

  // Reviews
  await Promise.all([
    prisma.review.create({
      data: { rating: 5, comment: "Absolutely amazing course! Sarah explains everything so clearly. I went from knowing nothing to building full-stack apps in just 2 months. Highly recommended!", userId: student1.id, courseId: course1.id },
    }),
    prisma.review.create({
      data: { rating: 4, comment: "Great content and well-structured. The projects are really helpful. Only wish there were more advanced topics covered.", userId: student2.id, courseId: course1.id },
    }),
    prisma.review.create({
      data: { rating: 5, comment: "Best web dev course I've ever taken. Worth every penny!", userId: student3.id, courseId: course1.id },
    }),
    prisma.review.create({
      data: { rating: 5, comment: "Emily is an incredible teacher! The design principles I learned here transformed my work.", userId: student2.id, courseId: course3.id },
    }),
  ]);

  // Discussion Posts
  const post1 = await prisma.discussionPost.create({
    data: {
      title: "How to center a div in CSS?",
      content: "I've been trying to center a div both horizontally and vertically but can't figure out the best approach. Can someone help?",
      userId: student1.id,
      courseId: course1.id,
    },
  });

  await prisma.discussionReply.create({
    data: {
      content: "The easiest way is to use flexbox on the parent:\n\ndisplay: flex;\njustify-content: center;\nalign-items: center;\n\nThis will center the child both horizontally and vertically!",
      userId: instructor1.id,
      postId: post1.id,
      isAnswer: true,
    },
  });

  await prisma.discussionReply.create({
    data: {
      content: "You can also use CSS Grid: display: grid; place-items: center;",
      userId: student2.id,
      postId: post1.id,
    },
  });

  // Notes
  await prisma.note.create({
    data: {
      content: "Remember: HTML is for structure, CSS is for styling, JavaScript is for behavior",
      timestamp: 120,
      userId: student1.id,
      lessonId: lessons1[0].id,
    },
  });

  // Bookmarks
  await prisma.bookmark.create({
    data: { userId: student1.id, lessonId: lessons1[1].id },
  });

  // Certificate for completed course
  await prisma.certificate.create({
    data: {
      userId: student2.id,
      courseTitle: course3.title,
      courseName: course3.slug,
      userName: "Maria Garcia",
      certificateId: "CERT-2024-001",
    },
  });

  // Payments
  await prisma.payment.create({
    data: {
      userId: student1.id,
      amount: 12.99,
      status: "COMPLETED",
      courseIds: [course1.id],
      currency: "USD",
    },
  });

  await prisma.payment.create({
    data: {
      userId: student2.id,
      amount: 24.98,
      status: "COMPLETED",
      courseIds: [course1.id, course3.id],
      currency: "USD",
    },
  });

  // Coupons
  await prisma.coupon.create({
    data: {
      code: "WELCOME50",
      discount: 50,
      maxUses: 100,
      usedCount: 23,
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.coupon.create({
    data: {
      code: "NEWYEAR2024",
      discount: 30,
      maxUses: 200,
      usedCount: 45,
      expiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
    },
  });

  // Notifications
  await Promise.all([
    prisma.notification.create({
      data: {
        userId: student1.id,
        type: "ENROLLMENT",
        title: "Enrollment Confirmed",
        message: "You have been enrolled in 'The Complete Web Development Bootcamp 2024'",
        link: `/learn/${course1.id}`,
      },
    }),
    prisma.notification.create({
      data: {
        userId: student1.id,
        type: "DISCUSSION_REPLY",
        title: "New Reply to Your Question",
        message: "Dr. Sarah Johnson replied to 'How to center a div in CSS?'",
        link: `/learn/${course1.id}`,
      },
    }),
    prisma.notification.create({
      data: {
        userId: student2.id,
        type: "CERTIFICATE",
        title: "Certificate Earned! 🎉",
        message: "Congratulations! You've earned a certificate for completing 'UI/UX Design Masterclass'",
        link: "/dashboard/certificates",
      },
    }),
  ]);

  console.log("✅ Database seeded successfully!");
  console.log("\n📧 Test Accounts:");
  console.log("  Admin:      admin@neolearn.com / password123");
  console.log("  Instructor: sarah@neolearn.com / password123");
  console.log("  Instructor: michael@neolearn.com / password123");
  console.log("  Instructor: emily@neolearn.com / password123");
  console.log("  Student:    alex@student.com / password123");
  console.log("  Student:    maria@student.com / password123");
  console.log("  Student:    james@student.com / password123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

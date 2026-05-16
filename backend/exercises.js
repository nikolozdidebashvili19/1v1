const exercises = [
  {
    id: 0,
    title: "1) Basic CRUD API",
    prompt: "ააწყეთ პროდუქტების CRUD Express-ის გამოყენებით. ინფორმაცია შეინახეთ products.json-ში.",
    examples: [
      "POST /products",
      "GET /products",
      "GET /products/:id",
      "PUT /products/:id",
      "DELETE /products/:id",
    ],
    answerChecks: [
      [/express/i],
      [/fs|readFile|writeFile/i],
      [/products\.json/i],
      [/app\.post|router\.post/i],
      [/app\.get|router\.get/i],
      [/app\.put|router\.put/i],
      [/app\.delete|router\.delete/i],
      [/\.find|findIndex|params\.id/i],
    ],
  },
  {
    id: 1,
    title: "2) User Registration API",
    prompt: "შექმენით POST /register endpoint. შეინახეთ username, password და email users.json-ში. არ დაუშვათ duplicate email.",
    examples: ["POST /register", "fields: username, password, email"],
    answerChecks: [[/\/register/i], [/users\.json/i], [/username/i], [/password/i], [/email/i], [/\.find/i]],
  },
  {
    id: 2,
    title: "3) Login System",
    prompt: 'შექმენით POST /login endpoint. თუ username/password სწორია, დააბრუნეთ {"message":"success"}.',
    examples: ["POST /login", "validate username and password"],
    answerChecks: [[/\/login/i], [/\.find/i], [/username/i], [/password/i], [/success/i]],
  },
  {
    id: 3,
    title: "4) Middleware Logger",
    prompt: "შექმენით middleware, რომელიც ყველა request-ზე დაბეჭდავს method, url და time.",
    examples: ["method", "url", "time"],
    answerChecks: [[/app\.use/i], [/req\.method/i], [/req\.url|originalUrl/i], [/Date|time/i], [/next\(\)/i]],
  },
  {
    id: 4,
    title: "5) Notes API",
    prompt: "ააწყეთ Notes CRUD title და description ველებით. დაამატეთ search query: /notes?search=node.",
    examples: ["title", "description", "/notes?search=node"],
    answerChecks: [[/notes/i], [/title/i], [/description/i], [/req\.query\.search/i]],
  },
  {
    id: 5,
    title: "6) Todo API",
    prompt: "Todo სისტემა: completed true/false და title. დაამატეთ PATCH /todos/:id completed update-სთვის.",
    examples: ["completed true/false", "PATCH /todos/:id"],
    answerChecks: [[/todos/i], [/completed/i], [/title/i], [/app\.patch|router\.patch/i]],
  },
  {
    id: 6,
    title: "7) Validation Middleware",
    prompt: "შექმენით middleware, რომელიც შეამოწმებს username length > 3 და password length > 6.",
    examples: ["username length > 3", "password length > 6"],
    answerChecks: [[/middleware|app\.use|function/i], [/username/i], [/password/i], [/length/i], [/400|status\(400\)/i]],
  },
  {
    id: 7,
    title: "8) Movie API",
    prompt: "Movie CRUD: title, year, rating. დამატებით დაალაგეთ rating-ის მიხედვით.",
    examples: ["title", "year", "rating sort"],
    answerChecks: [[/movie/i], [/title/i], [/year/i], [/rating/i], [/\.sort/i]],
  },
  {
    id: 8,
    title: "9) Random Quote API",
    prompt: "შექმენით GET /quote/random endpoint, რომელიც random quote-ს დააბრუნებს.",
    examples: ["GET /quote/random"],
    answerChecks: [[/\/quote\/random/i], [/Math\.random/i]],
  },
  {
    id: 9,
    title: "10) Counter API",
    prompt: "შექმენით API, რომელიც ითვლის რამდენჯერ გაიხსნა endpoint.",
    examples: ["request counter"],
    answerChecks: [[/let|var|const/i], [/counter|count/i], [/\+\+|\+=\s*1/i]],
  },
  {
    id: 10,
    title: "11) JWT Authentication",
    prompt: "დაამატეთ JWT login სისტემა. გამოიყენეთ jsonwebtoken.",
    examples: ["npm i jsonwebtoken", "jwt.sign()", "jwt.verify()"],
    answerChecks: [[/jsonwebtoken|jwt/i], [/jwt\.sign/i], [/jwt\.verify/i]],
  },
  {
    id: 11,
    title: "12) Protected Routes",
    prompt: "შექმენით route, რომელიც მხოლოდ token-ის შემთხვევაში იმუშავებს.",
    examples: ["Authorization header", "protected middleware"],
    answerChecks: [[/authorization/i], [/req\.headers/i], [/jwt\.verify|token/i], [/next\(\)/i]],
  },
  {
    id: 12,
    title: "13) File Upload API",
    prompt: "ფაილის ატვირთვა Express-ში multer-ის გამოყენებით.",
    examples: ['upload.single("image")'],
    answerChecks: [[/multer/i], [/upload\.single/i], [/image/i]],
  },
  {
    id: 13,
    title: "14) Pagination",
    prompt: "დაამატეთ pagination: /products?page=1&limit=5.",
    examples: ["/products?page=1&limit=5"],
    answerChecks: [[/req\.query/i], [/page/i], [/limit/i], [/\.slice/i]],
  },
  {
    id: 14,
    title: "15) Rate Limiter",
    prompt: "შექმენით rate limiter: 1 წუთში 5 request.",
    examples: ["npm i express-rate-limit", "5 requests per minute"],
    answerChecks: [[/express-rate-limit|rateLimit/i], [/windowMs/i], [/max/i], [/5/]],
  },
  {
    id: 15,
    title: "16) URL Shortener",
    prompt: "ააწყეთ პატარა bit.ly clone: POST /shorten და GET /:code.",
    examples: ["POST /shorten", "GET /:code"],
    answerChecks: [[/\/shorten/i], [/params\.code|:code|code/i], [/Math\.random/i], [/toString\(36\)/i]],
  },
  {
    id: 16,
    title: "17) Chat Backend",
    prompt: "შექმენით chat backend socket.io გამოყენებით.",
    examples: ["npm i socket.io", 'io.on("connection")'],
    answerChecks: [[/socket\.io|Server/i], [/io\.on/i], [/connection/i]],
  },
  {
    id: 17,
    title: "18) Weather API Proxy",
    prompt: "შექმენით API, რომელიც weather API-დან მოიტანს ინფორმაციას.",
    examples: ["npm i axios", "axios.get()"],
    answerChecks: [[/axios|fetch/i], [/\.get|fetch\(/i], [/weather/i]],
  },
  {
    id: 18,
    title: "19) Password Hashing",
    prompt: "password hash bcrypt-ით.",
    examples: ["bcrypt.hash()", "bcrypt.compare()"],
    answerChecks: [[/bcrypt/i], [/bcrypt\.hash/i], [/bcrypt\.compare/i]],
  },
  {
    id: 19,
    title: "20) Role System",
    prompt: "დაამატეთ role სისტემა: admin და user.",
    examples: ["admin", "user"],
    answerChecks: [[/role/i], [/admin/i], [/user/i], [/middleware|req\.user|next/i]],
  },
  {
    id: 20,
    title: "21) Blog API",
    prompt: "Blog CRUD: title, content, author. დამატებით დაამატეთ likes.",
    examples: ["title", "content", "author", "likes"],
    answerChecks: [[/blog|posts/i], [/title/i], [/content/i], [/author/i], [/likes/i]],
  },
  {
    id: 21,
    title: "22) Search API",
    prompt: "შექმენით search: /users?search=nika.",
    examples: ["/users?search=nika"],
    answerChecks: [[/users/i], [/req\.query\.search/i], [/includes/i]],
  },
  {
    id: 22,
    title: "23) Comments System",
    prompt: "Post-ზე comments სისტემა.",
    examples: ["comment array"],
    answerChecks: [[/post/i], [/comments?/i], [/\[\]|push|array/i]],
  },
  {
    id: 23,
    title: "24) Email Validator",
    prompt: "email validation regex-ით.",
    examples: ["/\\S+@\\S+\\.\\S+/"],
    answerChecks: [[/email/i], [/\\S\+@\\S\+\\.\\S\+|RegExp|\/.*@.*\//i]],
  },
  {
    id: 24,
    title: "25) Task Scheduler",
    prompt: "ყოველ 10 წამში console.log.",
    examples: ["setInterval()", "10000ms"],
    answerChecks: [[/setInterval/i], [/console\.log/i], [/10000|10\s*\*\s*1000/i]],
  },
  {
    id: 25,
    title: "26) Online Users Counter",
    prompt: "socket.io-თი online user count.",
    examples: ["connection", "disconnect"],
    answerChecks: [[/socket\.io|io\.on/i], [/connection/i], [/disconnect/i], [/count|online/i]],
  },
  {
    id: 26,
    title: "27) API Key Middleware",
    prompt: "შექმენით API key სისტემა.",
    examples: ['req.headers["x-api-key"]'],
    answerChecks: [[/x-api-key/i], [/req\.headers/i], [/middleware|app\.use|next/i]],
  },
  {
    id: 27,
    title: "28) Inventory System",
    prompt: "Warehouse API: stock, product, quantity. დამატებით stock 0-ზე ნაკლები არ გახდეს.",
    examples: ["stock", "product", "quantity"],
    answerChecks: [[/stock/i], [/product/i], [/quantity/i], [/>=\s*0|<\s*0|Math\.max/i]],
  },
  {
    id: 28,
    title: "29) Email Sender",
    prompt: "Email გაგზავნა Node.js-ით nodemailer-ის გამოყენებით.",
    examples: ["npm i nodemailer", "transporter.sendMail()"],
    answerChecks: [[/nodemailer/i], [/createTransport|transporter/i], [/sendMail/i]],
  },
  {
    id: 29,
    title: "30) Image Gallery API",
    prompt: "Image upload + delete.",
    examples: ["multer", "fs.unlink"],
    answerChecks: [[/multer/i], [/upload/i], [/fs\.unlink|unlink/i]],
  },
  {
    id: 30,
    title: "31) Likes System",
    prompt: "Post like/unlike სისტემა.",
    examples: ["user id array"],
    answerChecks: [[/like/i], [/unlike|filter|pull/i], [/user/i], [/\[\]|array|push/i]],
  },
  {
    id: 31,
    title: "32) Notification System",
    prompt: "შექმენით notification სისტემა.",
    examples: ["array/object store"],
    answerChecks: [[/notification/i], [/\[\]|\{\}|array|object/i]],
  },
  {
    id: 32,
    title: "33) Admin Dashboard Stats",
    prompt: "დააბრუნეთ total users, total products და total orders.",
    examples: ["total users", "total products", "total orders"],
    answerChecks: [[/users/i], [/products/i], [/orders/i], [/\.length/i]],
  },
  {
    id: 33,
    title: "34) Orders API",
    prompt: "Order CRUD: products, totalPrice, userId. დამატებით calculate total automatically.",
    examples: ["products", "totalPrice", "userId"],
    answerChecks: [[/orders?/i], [/products/i], [/totalPrice/i], [/userId/i], [/reduce|sum|\*/i]],
  },
  {
    id: 34,
    title: "35) Webhook Receiver",
    prompt: "შექმენით webhook endpoint.",
    examples: ["app.post('/webhook')"],
    answerChecks: [[/app\.post|router\.post/i], [/\/webhook/i]],
  },
  {
    id: 35,
    title: "36) Refresh Token System",
    prompt: "JWT refresh token სისტემა.",
    examples: ["access token", "refresh token"],
    answerChecks: [[/accessToken|access token/i], [/refreshToken|refresh token/i], [/jwt\.sign/i], [/jwt\.verify/i]],
  },
  {
    id: 36,
    title: "37) OTP Verification",
    prompt: "6 digit OTP სისტემა.",
    examples: ["Math.floor(100000 + Math.random()*900000)"],
    answerChecks: [[/Math\.floor/i], [/Math\.random/i], [/100000/i], [/900000/i]],
  },
  {
    id: 37,
    title: "38) Real-time Notifications",
    prompt: "socket.io notification სისტემა.",
    examples: ["io.emit()"],
    answerChecks: [[/socket\.io|io/i], [/io\.emit/i], [/notification/i]],
  },
  {
    id: 38,
    title: "39) AI Chat Backend",
    prompt: "შექმენით backend, რომელიც AI API-ს უკავშირდება. POST /chat.",
    examples: ["POST /chat", "axios/fetch"],
    answerChecks: [[/\/chat/i], [/axios|fetch/i], [/api/i]],
  },
  {
    id: 39,
    title: "40) Mini E-commerce Backend",
    prompt: "სრული პატარა shop backend: auth, products, cart, orders, admin, JWT, file upload. დამატებით MongoDB დაამატეთ.",
    examples: ["express", "mongoose", "bcrypt", "jsonwebtoken", "multer", "cors"],
    answerChecks: [
      [/express/i],
      [/mongoose|MongoDB/i],
      [/bcrypt/i],
      [/jsonwebtoken|jwt/i],
      [/multer/i],
      [/cors/i],
      [/auth/i],
      [/products/i],
      [/cart/i],
      [/orders/i],
      [/admin/i],
    ],
  },
];

function publicExercise(exercise) {
  return {
    id: exercise.id,
    title: exercise.title,
    prompt: exercise.prompt,
    examples: exercise.examples,
  };
}

function getPublicExercises() {
  return exercises.map(publicExercise);
}

function getExerciseById(exerciseId) {
  return exercises.find((exercise) => exercise.id === exerciseId);
}

function getRandomExerciseId(currentExerciseId) {
  if (exercises.length === 1) {
    return exercises[0].id;
  }

  let nextExerciseId = currentExerciseId;

  while (nextExerciseId === currentExerciseId) {
    nextExerciseId = exercises[Math.floor(Math.random() * exercises.length)].id;
  }

  return nextExerciseId;
}

function validateExerciseSolution(exerciseId, solution) {
  const exercise = getExerciseById(exerciseId);
  const submitted = String(solution || "");

  if (!exercise) {
    return { correct: false, message: "Exercise not found." };
  }

  if (submitted.trim().length < 10) {
    return { correct: false, message: "Submit a real answer before checking." };
  }

  const missingGroups = exercise.answerChecks.filter(
    (checks) => !checks.some((check) => check.test(submitted)),
  );

  if (missingGroups.length > 0) {
    return { correct: false, message: "Wrong answer. Keep working and submit again." };
  }

  return { correct: true };
}

module.exports = {
  getPublicExercises,
  getRandomExerciseId,
  validateExerciseSolution,
};

const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { db } = require("../config/database");

// Налаштування для зберігання завантажених файлів
const uploadDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(
      null,
      file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname)
    );
  },
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|mp4|avi|mov|webm|pdf|doc|docx|txt/;
    const extname = allowedTypes.test(
      path.extname(file.originalname).toLowerCase()
    );
    const mimetype = allowedTypes.test(file.mimetype);

    if (extname && mimetype) {
      return cb(null, true);
    } else {
      cb(new Error("Непідтримуваний тип файлу"));
    }
  },
});

// Функція для перевірки тексту на ШІ (демонстраційна версія)
const analyzeTextForAI = (text) => {
  if (!text || text.length < 50) {
    return {
      aiProbability: 0.3,
      confidence: "low",
      indicators: ["Мало тексту для аналізу"],
    };
  }

  // Простий аналіз на основі характеристик ШІ-генерованого тексту
  const indicators = [];
  let aiScore = 0;

  // Перевірка на занадто правильну структуру
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0);
  if (sentences.length > 0) {
    const avgLength =
      sentences.reduce((sum, s) => sum + s.length, 0) / sentences.length;
    if (avgLength > 100 && avgLength < 120) {
      aiScore += 0.2;
      indicators.push("Однорідність довжини речень");
    }
  }

  // Перевірка на повторення фраз
  const words = text.toLowerCase().split(/\s+/);
  const wordFreq = {};
  words.forEach((word) => {
    wordFreq[word] = (wordFreq[word] || 0) + 1;
  });
  const maxFreq = Math.max(...Object.values(wordFreq));
  if (maxFreq > words.length * 0.1) {
    aiScore += 0.15;
    indicators.push("Часте повторення слів");
  }

  // Перевірка на шаблонні фрази
  const commonAIPhrases = [
    "важливо зазначити",
    "слід відмітити",
    "необхідно підкреслити",
    "варто звернути увагу",
    "у цьому контексті",
    "з точки зору",
  ];
  const foundPhrases = commonAIPhrases.filter((phrase) =>
    text.toLowerCase().includes(phrase)
  );
  if (foundPhrases.length > 0) {
    aiScore += foundPhrases.length * 0.1;
    indicators.push(`Знайдено шаблонні фрази: ${foundPhrases.join(", ")}`);
  }

  // Перевірка на занадто формальний стиль
  const formalWords = ["отже", "таким чином", "зокрема", "передусім"];
  const formalCount = formalWords.filter((word) =>
    text.toLowerCase().includes(word)
  ).length;
  if (formalCount > 2) {
    aiScore += 0.15;
    indicators.push("Занадто формальний стиль");
  }

  // Нормалізація результату
  const aiProbability = Math.min(aiScore, 0.95);
  let confidence = "low";
  if (aiProbability > 0.7) confidence = "high";
  else if (aiProbability > 0.5) confidence = "medium";

  return {
    aiProbability: Math.round(aiProbability * 100) / 100,
    confidence,
    indicators:
      indicators.length > 0 ? indicators : ["Текст виглядає природно"],
    humanProbability: Math.round((1 - aiProbability) * 100) / 100,
  };
};

// Функція для збереження результату перевірки
const saveDetection = (userId, contentType, analysis, filePath = null) => {
  return new Promise((resolve, reject) => {
    db.run(
      `INSERT INTO ai_detections (user_id, content_type, ai_probability, human_probability, confidence, indicators, file_path)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        contentType,
        analysis.aiProbability,
        analysis.humanProbability || 1 - analysis.aiProbability,
        analysis.confidence,
        JSON.stringify(analysis.indicators || []),
        filePath,
      ],
      function (err) {
        if (err) {
          console.error("Помилка збереження результату перевірки:", err);
          reject(err);
        } else {
          resolve(this.lastID);
        }
      }
    );
  });
};

// Перевірка тексту
const checkText = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || text.trim().length === 0) {
      return res.status(400).json({ error: "Текст для перевірки не надано" });
    }

    const analysis = analyzeTextForAI(text);
    const userId = req.user.userId;

    // Зберігаємо результат
    try {
      await saveDetection(userId, "text", analysis);
    } catch (err) {
      console.error("Помилка збереження результату:", err);
    }

    res.json({
      type: "text",
      content: text.substring(0, 200) + (text.length > 200 ? "..." : ""),
      analysis: {
        ...analysis,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("Помилка перевірки тексту:", error);
    res.status(500).json({ error: "Помилка аналізу тексту" });
  }
};

// Перевірка зображення
const checkImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Файл зображення не завантажено" });
    }

    // Для демонстрації: симулюємо аналіз зображення
    // У реальному проекті тут буде використовуватися модель для перевірки ШІ-генерованих зображень
    const analysis = {
      aiProbability: Math.random() * 0.6 + 0.2, // Від 0.2 до 0.8 для демонстрації
      confidence: ["low", "medium", "high"][Math.floor(Math.random() * 3)],
      indicators: [
        "Аналіз метаданих",
        "Перевірка артефактів компресії",
        "Аналіз текстури",
        "Перевірка консистентності освітлення",
      ],
      humanProbability: Math.random() * 0.6 + 0.2,
      imageInfo: {
        filename: req.file.filename,
        originalname: req.file.originalname,
        size: req.file.size,
        mimetype: req.file.mimetype,
      },
    };

    analysis.aiProbability = Math.round(analysis.aiProbability * 100) / 100;
    analysis.humanProbability =
      Math.round(analysis.humanProbability * 100) / 100;

    const userId = req.user.userId;
    const filePath = `/uploads/${req.file.filename}`;

    // Зберігаємо результат
    try {
      await saveDetection(userId, "image", analysis, filePath);
    } catch (err) {
      console.error("Помилка збереження результату:", err);
    }

    res.json({
      type: "image",
      content: req.file.originalname,
      analysis: {
        ...analysis,
        timestamp: new Date().toISOString(),
      },
      fileUrl: filePath,
    });
  } catch (error) {
    console.error("Помилка перевірки зображення:", error);
    res.status(500).json({ error: "Помилка аналізу зображення" });
  }
};

// Перевірка відео
const checkVideo = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Файл відео не завантажено" });
    }

    // Для демонстрації: симулюємо аналіз відео
    const analysis = {
      aiProbability: Math.random() * 0.5 + 0.25, // Від 0.25 до 0.75
      confidence: ["low", "medium", "high"][Math.floor(Math.random() * 3)],
      indicators: [
        "Аналіз кадрів на консистентність",
        "Перевірка руху та анімації",
        "Аналіз синхронізації звуку",
        "Перевірка артефактів обробки",
      ],
      humanProbability: Math.random() * 0.5 + 0.25,
      videoInfo: {
        filename: req.file.filename,
        originalname: req.file.originalname,
        size: req.file.size,
        mimetype: req.file.mimetype,
      },
    };

    analysis.aiProbability = Math.round(analysis.aiProbability * 100) / 100;
    analysis.humanProbability =
      Math.round(analysis.humanProbability * 100) / 100;

    const userId = req.user.userId;
    const filePath = `/uploads/${req.file.filename}`;

    // Зберігаємо результат
    try {
      await saveDetection(userId, "video", analysis, filePath);
    } catch (err) {
      console.error("Помилка збереження результату:", err);
    }

    res.json({
      type: "video",
      content: req.file.originalname,
      analysis: {
        ...analysis,
        timestamp: new Date().toISOString(),
      },
      fileUrl: filePath,
    });
  } catch (error) {
    console.error("Помилка перевірки відео:", error);
    res.status(500).json({ error: "Помилка аналізу відео" });
  }
};

// Перевірка поста (комбінована: текст + можливо зображення)
const checkPost = async (req, res) => {
  try {
    const { text, title } = req.body;
    const imageFile = req.file;

    if (!text && !title) {
      return res
        .status(400)
        .json({ error: "Текст або заголовок поста не надано" });
    }

    const fullText = `${title || ""} ${text || ""}`.trim();

    let textAnalysis = null;
    let imageAnalysis = null;

    // Аналіз тексту
    if (fullText.length > 0) {
      textAnalysis = analyzeTextForAI(fullText);
    }

    // Аналіз зображення, якщо є
    if (imageFile) {
      imageAnalysis = {
        aiProbability: Math.random() * 0.6 + 0.2,
        confidence: ["low", "medium", "high"][Math.floor(Math.random() * 3)],
        indicators: ["Аналіз метаданих зображення"],
        humanProbability: Math.random() * 0.6 + 0.2,
      };
      imageAnalysis.aiProbability =
        Math.round(imageAnalysis.aiProbability * 100) / 100;
      imageAnalysis.humanProbability =
        Math.round(imageAnalysis.humanProbability * 100) / 100;
    }

    // Загальна оцінка
    let overallAIProbability = 0;
    if (textAnalysis) overallAIProbability += textAnalysis.aiProbability * 0.7;
    if (imageAnalysis)
      overallAIProbability += imageAnalysis.aiProbability * 0.3;
    if (textAnalysis && imageAnalysis)
      overallAIProbability = overallAIProbability / 2;

    overallAIProbability = Math.round(overallAIProbability * 100) / 100;

    const overallAnalysis = {
      aiProbability: overallAIProbability,
      humanProbability: Math.round((1 - overallAIProbability) * 100) / 100,
      confidence:
        overallAIProbability > 0.7
          ? "high"
          : overallAIProbability > 0.5
          ? "medium"
          : "low",
      indicators: [
        ...(textAnalysis?.indicators || []),
        ...(imageAnalysis?.indicators || []),
      ],
    };

    const userId = req.user.userId;
    const filePath = imageFile ? `/uploads/${imageFile.filename}` : null;

    // Зберігаємо результат
    try {
      await saveDetection(userId, "post", overallAnalysis, filePath);
    } catch (err) {
      console.error("Помилка збереження результату:", err);
    }

    res.json({
      type: "post",
      content: {
        title: title || "",
        text: text
          ? text.substring(0, 200) + (text.length > 200 ? "..." : "")
          : "",
        hasImage: !!imageFile,
      },
      analysis: {
        overallAIProbability,
        overallHumanProbability: overallAnalysis.humanProbability,
        textAnalysis,
        imageAnalysis,
        confidence: overallAnalysis.confidence,
        timestamp: new Date().toISOString(),
      },
      fileUrl: filePath,
    });
  } catch (error) {
    console.error("Помилка перевірки поста:", error);
    res.status(500).json({ error: "Помилка аналізу поста" });
  }
};

// Статистика перевірок на ШІ
const getDetectionStats = (req, res) => {
  const stats = {};

  // Загальна кількість перевірок
  db.get(
    "SELECT COUNT(*) as total FROM ai_detections",
    [],
    (err, totalResult) => {
      if (err) {
        return res.status(500).json({ error: "Помилка отримання статистики" });
      }
      stats.totalDetections = totalResult.total;

      // Статистика за типами контенту
      db.all(
        `SELECT content_type, COUNT(*) as count 
       FROM ai_detections 
       GROUP BY content_type`,
        [],
        (err, typeResults) => {
          if (err) {
            return res
              .status(500)
              .json({ error: "Помилка отримання статистики" });
          }
          stats.byType = typeResults;

          // Середня ймовірність ШІ
          db.get(
            `SELECT AVG(ai_probability) as avgAI, AVG(human_probability) as avgHuman 
           FROM ai_detections`,
            [],
            (err, avgResult) => {
              if (err) {
                return res
                  .status(500)
                  .json({ error: "Помилка отримання статистики" });
              }
              stats.averageAIProbability =
                Math.round((avgResult.avgAI || 0) * 100) / 100;
              stats.averageHumanProbability =
                Math.round((avgResult.avgHuman || 0) * 100) / 100;

              // Статистика за рівнем впевненості
              db.all(
                `SELECT confidence, COUNT(*) as count 
               FROM ai_detections 
               GROUP BY confidence`,
                [],
                (err, confidenceResults) => {
                  if (err) {
                    return res
                      .status(500)
                      .json({ error: "Помилка отримання статистики" });
                  }
                  stats.byConfidence = confidenceResults;

                  // Перевірки за останні 7 днів
                  db.all(
                    `SELECT DATE(created_at) as date, COUNT(*) as count 
                   FROM ai_detections 
                   WHERE created_at >= datetime('now', '-7 days')
                   GROUP BY DATE(created_at)
                   ORDER BY date DESC`,
                    [],
                    (err, dailyResults) => {
                      if (err) {
                        return res
                          .status(500)
                          .json({ error: "Помилка отримання статистики" });
                      }
                      stats.last7Days = dailyResults;

                      // Останні перевірки
                      db.all(
                        `SELECT ad.*, u.username 
                       FROM ai_detections ad
                       LEFT JOIN users u ON ad.user_id = u.id
                       ORDER BY ad.created_at DESC
                       LIMIT 10`,
                        [],
                        (err, recentResults) => {
                          if (err) {
                            return res
                              .status(500)
                              .json({ error: "Помилка отримання статистики" });
                          }
                          stats.recentDetections = recentResults.map((d) => ({
                            ...d,
                            indicators: d.indicators
                              ? JSON.parse(d.indicators)
                              : [],
                          }));

                          // Статистика користувачів, які робили перевірки
                          db.all(
                            `SELECT u.id, u.username, u.email, COUNT(ad.id) as detection_count,
                             AVG(ad.ai_probability) as avg_ai_probability
                             FROM users u
                             INNER JOIN ai_detections ad ON u.id = ad.user_id
                             GROUP BY u.id, u.username, u.email
                             ORDER BY detection_count DESC
                             LIMIT 10`,
                            [],
                            (err, usersResults) => {
                              if (err) {
                                return res
                                  .status(500)
                                  .json({
                                    error: "Помилка отримання статистики",
                                  });
                              }
                              stats.activeUsers = usersResults.map((u) => ({
                                ...u,
                                avg_ai_probability:
                                  Math.round(
                                    (u.avg_ai_probability || 0) * 100
                                  ) / 100,
                              }));

                              // Загальна кількість унікальних користувачів
                              db.get(
                                `SELECT COUNT(DISTINCT user_id) as unique_users FROM ai_detections`,
                                [],
                                (err, uniqueUsersResult) => {
                                  if (err) {
                                    return res
                                      .status(500)
                                      .json({
                                        error: "Помилка отримання статистики",
                                      });
                                  }
                                  stats.uniqueUsers =
                                    uniqueUsersResult.unique_users;

                                  // Статистика коментарів (загальна інформація про коментарі в системі)
                                  db.get(
                                    `SELECT COUNT(*) as total FROM comments`,
                                    [],
                                    (err, commentsResult) => {
                                      if (err) {
                                        return res
                                          .status(500)
                                          .json({
                                            error:
                                              "Помилка отримання статистики",
                                          });
                                      }
                                      stats.totalComments =
                                        commentsResult.total;

                                      // Коментарі за останні 7 днів
                                      db.all(
                                        `SELECT DATE(created_at) as date, COUNT(*) as count 
                                         FROM comments 
                                         WHERE created_at >= datetime('now', '-7 days')
                                         GROUP BY DATE(created_at)
                                         ORDER BY date DESC`,
                                        [],
                                        (err, commentsDaily) => {
                                          if (err) {
                                            return res
                                              .status(500)
                                              .json({
                                                error:
                                                  "Помилка отримання статистики",
                                              });
                                          }
                                          stats.commentsLast7Days =
                                            commentsDaily;

                                          // Активність перевірок (детальна активність)
                                          db.all(
                                            `SELECT DATE(created_at) as date, 
                                             COUNT(*) as total_checks,
                                             COUNT(DISTINCT user_id) as unique_users,
                                             AVG(ai_probability) as avg_ai
                                             FROM ai_detections 
                                             WHERE created_at >= datetime('now', '-30 days')
                                             GROUP BY DATE(created_at)
                                             ORDER BY date DESC`,
                                            [],
                                            (err, activityResults) => {
                                              if (err) {
                                                return res
                                                  .status(500)
                                                  .json({
                                                    error:
                                                      "Помилка отримання статистики",
                                                  });
                                              }
                                              stats.activity30Days =
                                                activityResults.map((a) => ({
                                                  ...a,
                                                  avg_ai:
                                                    Math.round(
                                                      (a.avg_ai || 0) * 100
                                                    ) / 100,
                                                }));

                                              // Загальна активність (всі дії в системі)
                                              db.get(
                                                `SELECT COUNT(*) as total FROM user_activity`,
                                                [],
                                                (err, totalActivityResult) => {
                                                  if (err) {
                                                    return res
                                                      .status(500)
                                                      .json({
                                                        error:
                                                          "Помилка отримання статистики",
                                                      });
                                                  }
                                                  stats.totalActivity =
                                                    totalActivityResult.total;

                                                  // Активність за типами дій
                                                  db.all(
                                                    `SELECT action_type, COUNT(*) as count 
                                                     FROM user_activity 
                                                     GROUP BY action_type 
                                                     ORDER BY count DESC`,
                                                    [],
                                                    (err, activityByType) => {
                                                      if (err) {
                                                        return res
                                                          .status(500)
                                                          .json({
                                                            error:
                                                              "Помилка отримання статистики",
                                                          });
                                                      }
                                                      stats.activityByType =
                                                        activityByType;

                                                      res.json(stats);
                                                    }
                                                  );
                                                }
                                              );
                                            }
                                          );
                                        }
                                      );
                                    }
                                  );
                                }
                              );
                            }
                          );
                        }
                      );
                    }
                  );
                }
              );
            }
          );
        }
      );
    }
  );
};

module.exports = {
  upload,
  checkText,
  checkImage,
  checkVideo,
  checkPost,
  getDetectionStats,
};

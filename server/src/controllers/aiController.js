const { GoogleGenAI } = require("@google/genai");

const matchResume = async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        success: false,
        message: "Gemini API key is missing",
      });
    }

    const { resume, jobDescription } = req.body;

    if (!resume || !jobDescription) {
      return res.status(400).json({
        success: false,
        message: "Resume and job description are required",
      });
    }

    console.log("AI Matcher: Starting...");

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    const prompt = `
You are an expert technical recruiter.

Compare this resume with the job description.

RESUME:
${resume}

JOB DESCRIPTION:
${jobDescription}

Return ONLY valid JSON in this exact format:

{
  "matchScore": 0,
  "matchingSkills": [],
  "missingSkills": [],
  "strengths": [],
  "improvements": [],
  "summary": ""
}

Rules:
- matchScore must be a number between 0 and 100.
- matchingSkills must contain skills present in both.
- missingSkills must contain important requirements missing from the resume.
- strengths must contain relevant candidate strengths.
- improvements must contain practical suggestions.
- summary must be a short recruiter-style assessment.
- Do not use markdown.
- Do not use code fences.
`;

    console.log("AI Matcher: Calling Gemini...");

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
    });

    const text = response.text;

    console.log("AI Matcher: Response received");

    if (!text) {
      throw new Error("Gemini returned an empty response");
    }

    console.log("Gemini response:", text);

    const cleanedText = text
      .replaceAll("```json", "")
      .replaceAll("```", "")
      .trim();

    let result;

    try {
      result = JSON.parse(cleanedText);
    } catch (error) {
      console.error("JSON parsing failed:", error);
      console.error("Raw Gemini response:", text);

      return res.status(500).json({
        success: false,
        message: "Gemini returned invalid JSON",
      });
    }

    return res.status(200).json({
      success: true,
      result,
    });
  } catch (error) {
    console.error("========== AI MATCHER ERROR ==========");
    console.error(error);
    console.error("Message:", error.message);
    console.error("======================================");

    return res.status(500).json({
      success: false,
      message: "AI matching failed",
      error: error.message,
    });
  }
};

module.exports = {
  matchResume,
};
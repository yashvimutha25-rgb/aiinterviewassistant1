/* =========================================================
   AI INTERVIEW ASSISTANT - RESUME ANALYZER HEADER
   C++ header for resume parsing and ATS scoring.
   ========================================================= */

#ifndef RESUME_ANALYZER_H
#define RESUME_ANALYZER_H

#include <string>
#include <vector>

/**
 * Struct to hold parsed resume data.
 */
struct ResumeData {
    std::string name;
    std::vector<std::string> skills;
    std::vector<std::string> projects;
    std::vector<std::string> education;
    std::string experience;
};

/**
 * Struct to hold ATS score result.
 */
struct ATSScoreResult {
    int score;                          // 0-100
    std::vector<std::string> missingSkills;
    std::vector<std::string> suggestions;
};

/**
 * ResumeAnalyzer class - parses resume text and calculates ATS score.
 * This is the C++ backend version. The same logic is mirrored in
 * js/resume.js for frontend use.
 */
class ResumeAnalyzer {
public:
    /**
     * Parse plain text resume content.
     * @param content The raw text content of the resume.
     * @return Structured ResumeData.
     */
    ResumeData parseResume(const std::string& content);

    /**
     * Calculate ATS score based on parsed resume data.
     * @param data The parsed resume data.
     * @return ATSScoreResult containing score and suggestions.
     */
    ATSScoreResult calculateATSScore(const ResumeData& data);

private:
    /**
     * Convert a string to lowercase.
     */
    std::string toLower(const std::string& str);

    /**
     * Check if a string contains a keyword (case-insensitive).
     */
    bool containsKeyword(const std::string& text, const std::string& keyword);
};

#endif // RESUME_ANALYZER_H
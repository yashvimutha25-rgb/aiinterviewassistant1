/* =========================================================
   AI INTERVIEW ASSISTANT - RESUME ANALYZER (C++ Backend)
   Parses resume text and extracts structured information.
   Compile: g++ -o resume_analyzer resume_analyzer.cpp
   ========================================================= */

#include "../include/resume_analyzer.h"
#include <iostream>
#include <fstream>
#include <sstream>
#include <algorithm>
#include <cctype>

/**
 * Convert a string to lowercase.
 */
std::string ResumeAnalyzer::toLower(const std::string& str) {
    std::string result = str;
    std::transform(result.begin(), result.end(), result.begin(),
                   [](unsigned char c) { return std::tolower(c); });
    return result;
}

/**
 * Check if text contains a keyword (case-insensitive).
 */
bool ResumeAnalyzer::containsKeyword(const std::string& text, const std::string& keyword) {
    return toLower(text).find(toLower(keyword)) != std::string::npos;
}

/**
 * Parse plain text resume content into structured ResumeData.
 * Logic mirrors js/resume.js parseResume().
 */
ResumeData ResumeAnalyzer::parseResume(const std::string& content) {
    ResumeData data;
    std::stringstream ss(content);
    std::string line;
    std::vector<std::string> lines;

    // Read all lines
    while (std::getline(ss, line)) {
        // Trim leading/trailing whitespace
        line.erase(0, line.find_first_not_of(" \t\r\n"));
        line.erase(line.find_last_not_of(" \t\r\n") + 1);
        if (!line.empty()) {
            lines.push_back(line);
        }
    }

    // --- Extract Name (first non-empty line that's short) ---
    for (const auto& l : lines) {
        if (l.length() > 0 && l.length() < 60 &&
            l.find("Email") == std::string::npos &&
            l.find("Phone") == std::string::npos &&
            l.find("GitHub") == std::string::npos &&
            l.find("LinkedIn") == std::string::npos &&
            l.find("Resume") == std::string::npos) {
            data.name = l;
            break;
        }
    }
    if (data.name.empty()) {
        data.name = "Unknown";
    }

    // --- Extract Skills ---
    std::vector<std::string> skillKeywords = {
        "python", "javascript", "java", "c++", "c#", "ruby", "go", "rust", "swift",
        "typescript", "html", "css", "react", "angular", "vue", "node", "express",
        "django", "flask", "spring", "sql", "mongodb", "mysql", "postgresql",
        "git", "docker", "kubernetes", "aws", "azure", "gcp", "linux",
        "machine learning", "deep learning", "ai", "data science", "nlp",
        "tensorflow", "pytorch", "scikit-learn", "pandas", "numpy",
        "rest api", "graphql", "firebase", "redis", "jenkins", "ci/cd",
        "agile", "scrum", "jira", "figma", "photoshop", "ui/ux"
    };

    std::string lowerContent = toLower(content);
    for (const auto& skill : skillKeywords) {
        if (lowerContent.find(skill) != std::string::npos) {
            data.skills.push_back(skill);
        }
    }

    // --- Extract Projects ---
    bool inProjects = false;
    for (const auto& l : lines) {
        std::string lower = toLower(l);
        if (lower.find("projects") == 0 || lower.find("project experience") == 0) {
            inProjects = true;
            continue;
        }
        if (inProjects) {
            if (lower.find("education") == 0 || lower.find("experience") == 0 ||
                lower.find("skills") == 0 || lower.find("work") == 0 ||
                lower.find("certifications") == 0 || lower.find("awards") == 0) {
                inProjects = false;
                continue;
            }
            if (l.length() > 5) {
                data.projects.push_back(l);
            }
        }
    }
    if (data.projects.empty()) {
        data.projects.push_back("Not specified");
    }

    // --- Extract Education ---
    std::vector<std::string> eduKeywords = {
        "bachelor", "master", "phd", "b.tech", "m.tech", "b.e.", "m.e.",
        "b.sc", "m.sc", "bca", "mca", "degree", "university", "college"
    };
    for (const auto& l : lines) {
        std::string lower = toLower(l);
        for (const auto& keyword : eduKeywords) {
            if (lower.find(keyword) != std::string::npos && l.length() > 5) {
                data.education.push_back(l);
                break;
            }
        }
    }
    if (data.education.empty()) {
        data.education.push_back("Not specified");
    }

    // --- Extract Experience ---
    bool inExp = false;
    for (const auto& l : lines) {
        std::string lower = toLower(l);
        if (lower.find("experience") == 0 || lower.find("work experience") == 0 ||
            lower.find("professional experience") == 0) {
            inExp = true;
            continue;
        }
        if (inExp) {
            if (lower.find("education") == 0 || lower.find("projects") == 0 ||
                lower.find("skills") == 0 || lower.find("certifications") == 0) {
                inExp = false;
                continue;
            }
            if (l.length() > 5) {
                if (data.experience.empty()) {
                    data.experience = l;
                } else {
                    data.experience += "; " + l;
                }
            }
        }
    }
    if (data.experience.empty()) {
        data.experience = "Not specified";
    }

    return data;
}

/**
 * Calculate ATS score based on parsed resume data.
 * Logic mirrors js/resume.js calculateATSScore().
 */
ATSScoreResult ResumeAnalyzer::calculateATSScore(const ResumeData& data) {
    ATSScoreResult result;
    result.score = 0;

    // 1. Name present (+10)
    if (data.name != "Unknown") {
        result.score += 10;
    } else {
        result.suggestions.push_back("Add your full name at the top of the resume.");
    }

    // 2. Skills count (+5 per skill, max 25)
    int skillScore = std::min((int)data.skills.size() * 5, 25);
    result.score += skillScore;
    if (data.skills.size() < 5) {
        result.suggestions.push_back("Add more relevant technical skills (aim for 5-10 skills).");
    }

    // 3. Projects present (+15)
    if (!data.projects.empty() && data.projects[0] != "Not specified") {
        result.score += 15;
    } else {
        result.suggestions.push_back("Add at least 2-3 projects with descriptions.");
    }

    // 4. Education present (+15)
    if (!data.education.empty() && data.education[0] != "Not specified") {
        result.score += 15;
    } else {
        result.suggestions.push_back("Add your education details (degree, university, year).");
    }

    // 5. Experience present (+15)
    if (data.experience != "Not specified") {
        result.score += 15;
    } else {
        result.suggestions.push_back("Add work experience or internship details.");
    }

    // 6. Experience length bonus (+10)
    if (data.experience.length() > 50) {
        result.score += 10;
    } else if (data.experience != "Not specified") {
        result.suggestions.push_back("Add more details to your experience section.");
    }

    // 7. Skills diversity bonus (+10)
    if (data.skills.size() >= 8) {
        result.score += 10;
    }

    // 8. Missing common skills
    std::vector<std::string> commonSkills = {"python", "javascript", "sql", "git", "html", "css"};
    for (const auto& skill : commonSkills) {
        bool found = false;
        for (const auto& s : data.skills) {
            if (toLower(s) == skill) {
                found = true;
                break;
            }
        }
        if (!found) {
            result.missingSkills.push_back(skill);
        }
    }
    if (!result.missingSkills.empty()) {
        std::string suggestion = "Consider adding these common skills: ";
        for (size_t i = 0; i < result.missingSkills.size(); ++i) {
            if (i > 0) suggestion += ", ";
            suggestion += result.missingSkills[i];
        }
        suggestion += ".";
        result.suggestions.push_back(suggestion);
    }

    // Cap score at 100
    if (result.score > 100) result.score = 100;

    return result;
}

/**
 * Main function - for CLI testing of the ResumeAnalyzer.
 * Usage: echo "resume text" | ./resume_analyzer
 *        Or provide a filename: ./resume_analyzer resume.txt
 */
int main(int argc, char* argv[]) {
    ResumeAnalyzer analyzer;
    std::string content;

    if (argc > 1) {
        // Read from file
        std::ifstream file(argv[1]);
        if (file.is_open()) {
            std::stringstream buffer;
            buffer << file.rdbuf();
            content = buffer.str();
            file.close();
        } else {
            std::cerr << "Error: Could not open file " << argv[1] << std::endl;
            return 1;
        }
    } else {
        // Read from stdin
        std::string line;
        while (std::getline(std::cin, line)) {
            content += line + "\n";
        }
    }

    if (content.empty()) {
        std::cerr << "Error: No content provided." << std::endl;
        return 1;
    }

    // Parse resume
    ResumeData data = analyzer.parseResume(content);

    // Output results
    std::cout << "\n========== RESUME ANALYSIS ==========\n";
    std::cout << "Name: " << data.name << "\n";
    std::cout << "Skills (" << data.skills.size() << "): ";
    for (const auto& s : data.skills) std::cout << s << ", ";
    std::cout << "\nProjects: ";
    for (const auto& p : data.projects) std::cout << p << " | ";
    std::cout << "\nEducation: ";
    for (const auto& e : data.education) std::cout << e << " | ";
    std::cout << "\nExperience: " << data.experience.substr(0, 100) << "...\n";

    // Calculate ATS score
    ATSScoreResult ats = analyzer.calculateATSScore(data);
    std::cout << "\n========== ATS SCORE ==========\n";
    std::cout << "Score: " << ats.score << "/100\n";
    if (!ats.missingSkills.empty()) {
        std::cout << "Missing Skills: ";
        for (const auto& s : ats.missingSkills) std::cout << s << ", ";
        std::cout << "\n";
    }
    std::cout << "Suggestions:\n";
    for (const auto& s : ats.suggestions) {
        std::cout << "  - " << s << "\n";
    }
    std::cout << "================================\n";

    return 0;
}
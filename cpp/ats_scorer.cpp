/* =========================================================
   AI INTERVIEW ASSISTANT - ATS SCORER (C++ Backend)
   Calculates ATS (Applicant Tracking System) scores
   based on resume content. This is a standalone utility
   that can also be used as a library.
   
   Compile: g++ -o ats_scorer ats_scorer.cpp
   Usage:   ./ats_scorer < resume.txt
   ========================================================= */

#include <iostream>
#include <fstream>
#include <string>
#include <vector>
#include <algorithm>
#include <cctype>
#include <sstream>

/**
 * Calculate ATS score based on resume text analysis.
 * @param resumeText The full text of the resume.
 * @return Score from 0-100.
 */
int calculateATSScore(const std::string& resumeText) {
    int score = 0;
    std::string lower = resumeText;
    std::transform(lower.begin(), lower.end(), lower.begin(),
                   [](unsigned char c) { return std::tolower(c); });

    // 1. Contact info (+10)
    if (lower.find("email") != std::string::npos) score += 5;
    if (lower.find("phone") != std::string::npos) score += 5;

    // 2. Section headers present (+5 each)
    if (lower.find("education") != std::string::npos) score += 5;
    if (lower.find("experience") != std::string::npos) score += 5;
    if (lower.find("projects") != std::string::npos) score += 5;
    if (lower.find("skills") != std::string::npos) score += 5;

    // 3. Technical skills present (+2 each, max 20)
    std::vector<std::string> skills = {
        "python", "javascript", "java", "c++", "c#", "ruby", "go", "swift",
        "html", "css", "react", "angular", "vue", "node", "django", "flask",
        "sql", "mongodb", "mysql", "git", "docker", "aws", "azure", "linux",
        "machine learning", "data science", "tensorflow", "pytorch"
    };
    int skillCount = 0;
    for (const auto& skill : skills) {
        if (lower.find(skill) != std::string::npos) {
            skillCount++;
            score += 2;
        }
    }
    if (skillCount > 10) score = score - (skillCount - 10) * 2; // Max 20 from skills

    // 4. Quantifiable achievements (+5 each)
    if (lower.find("increased") != std::string::npos ||
        lower.find("decreased") != std::string::npos ||
        lower.find("improved") != std::string::npos) score += 5;
    if (lower.find("%") != std::string::npos) score += 5;
    if (lower.find("led") != std::string::npos ||
        lower.find("managed") != std::string::npos ||
        lower.find("created") != std::string::npos) score += 5;

    // 5. Action verbs (+3 each, max 15)
    std::vector<std::string> verbs = {
        "developed", "designed", "implemented", "built", "created",
        "managed", "led", "improved", "optimized", "delivered",
        "launched", "deployed", "architected", "engineered"
    };
    int verbCount = 0;
    for (const auto& verb : verbs) {
        if (lower.find(verb) != std::string::npos) {
            verbCount++;
            score += 3;
            if (verbCount >= 5) break;
        }
    }

    // 6. Content length bonus
    int wordCount = 0;
    std::stringstream ss(resumeText);
    std::string word;
    while (ss >> word) wordCount++;
    if (wordCount > 200) score += 10;
    else if (wordCount > 100) score += 5;

    // Cap at 100
    if (score > 100) score = 100;
    return score;
}

/**
 * Main function - CLI interface for ATS scoring.
 */
int main(int argc, char* argv[]) {
    std::string content;
    std::string line;

    if (argc > 1) {
        // Read from file
        std::ifstream file(argv[1]);
        if (file.is_open()) {
            std::stringstream buffer;
            buffer << file.rdbuf();
            content = buffer.str();
            file.close();
        } else {
            std::cerr << "Error: Cannot open file " << argv[1] << std::endl;
            return 1;
        }
    } else {
        // Read from stdin
        while (std::getline(std::cin, line)) {
            content += line + "\n";
        }
    }

    if (content.empty()) {
        std::cerr << "Error: No input provided." << std::endl;
        return 1;
    }

    int score = calculateATSScore(content);
    std::cout << "ATS Score: " << score << "/100" << std::endl;

    // Provide feedback based on score
    std::cout << "Feedback: ";
    if (score >= 80) {
        std::cout << "Excellent resume! Well-optimized for ATS." << std::endl;
    } else if (score >= 60) {
        std::cout << "Good resume. Some improvements can boost your score." << std::endl;
    } else if (score >= 40) {
        std::cout << "Average resume. Consider adding more keywords and action verbs." << std::endl;
    } else {
        std::cout << "Needs significant improvement. Add section headers, skills, and achievements." << std::endl;
    }

    return 0;
}
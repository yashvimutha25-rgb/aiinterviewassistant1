/* =========================================================
   AI INTERVIEW ASSISTANT - INTERVIEW EVALUATOR (C++ Backend)
   Evaluates interview answers based on length, structure,
   technical depth, and confidence. Mirrors js/gemini.js
   localEvaluateAnswer() logic.
   
   Compile: g++ -o interview_evaluator interview_evaluator.cpp
   Usage:   ./interview_evaluator "question" "answer"
   ========================================================= */

#include <iostream>
#include <string>
#include <vector>
#include <algorithm>
#include <cctype>
#include <sstream>

/**
 * Struct to hold evaluation results.
 */
struct EvaluationResult {
    int score;          // 0-100
    std::string feedback;
    std::string strength;
    std::string weakness;
};

/**
 * Convert string to lowercase.
 */
std::string toLower(const std::string& str) {
    std::string result = str;
    std::transform(result.begin(), result.end(), result.begin(),
                   [](unsigned char c) { return std::tolower(c); });
    return result;
}

/**
 * Check if text contains any of the given keywords.
 */
bool containsAny(const std::string& text, const std::vector<std::string>& keywords) {
    std::string lower = toLower(text);
    for (const auto& kw : keywords) {
        if (lower.find(kw) != std::string::npos) return true;
    }
    return false;
}

/**
 * Count occurrences of keywords in text.
 */
int countOccurrences(const std::string& text, const std::vector<std::string>& keywords) {
    std::string lower = toLower(text);
    int count = 0;
    for (const auto& kw : keywords) {
        if (lower.find(kw) != std::string::npos) count++;
    }
    return count;
}

/**
 * Evaluate an interview answer.
 * @param question The interview question.
 * @param answer The candidate's answer.
 * @return EvaluationResult with score and feedback.
 */
EvaluationResult evaluateAnswer(const std::string& question, const std::string& answer) {
    EvaluationResult result;
    result.score = 50; // Start neutral
    std::vector<std::string> feedback;

    // 1. Length check
    if (answer.length() < 20) {
        result.score -= 20;
        feedback.push_back("Your answer is too short. Try to elaborate with more details.");
        result.weakness = "Answer too brief";
    } else if (answer.length() < 50) {
        result.score -= 10;
        feedback.push_back("Consider adding more detail to your answer.");
        result.weakness = "Could expand on details";
    } else if (answer.length() > 200) {
        result.score += 10;
        feedback.push_back("Good length! Detailed answers show thorough understanding.");
        result.strength = "Provided a detailed response";
    }

    // 2. Structure check (examples, specific experiences)
    std::vector<std::string> exampleWords = {
        "for example", "such as", "specifically", "in my experience",
        "i worked on", "i built", "i developed", "i implemented"
    };
    if (containsAny(answer, exampleWords)) {
        result.score += 15;
        feedback.push_back("Great use of specific examples!");
        result.strength = "Used concrete examples";
    }

    std::vector<std::string> structureWords = {
        "first", "second", "finally", "step 1", "step 2",
        "one", "another", "additionally", "moreover"
    };
    if (containsAny(answer, structureWords)) {
        result.score += 10;
        feedback.push_back("Good structured response with clear organization.");
        if (result.strength.empty()) result.strength = "Well-structured answer";
    }

    // 3. Technical depth check
    std::vector<std::string> techTerms = {
        "algorithm", "data structure", "api", "database", "function",
        "class", "object", "array", "loop", "recursion", "optimization",
        "scalability", "performance", "testing", "deployment", "architecture",
        "complexity", "polymorphism", "inheritance", "encapsulation",
        "abstraction", "http", "rest", "json", "sql", "nosql"
    };
    int techCount = countOccurrences(answer, techTerms);
    if (techCount >= 3) {
        result.score += 15;
        feedback.push_back("Shows good technical depth with relevant terminology.");
        result.strength = "Demonstrated technical knowledge";
    } else if (techCount == 0) {
        result.score -= 10;
        feedback.push_back("Try to include more technical details relevant to the question.");
        if (result.weakness.empty()) result.weakness = "Lacks technical depth";
    }

    // 4. Confidence check (avoiding hedging language)
    std::vector<std::string> hedgingWords = {
        "i think", "maybe", "perhaps", "i guess", "kind of",
        "sort of", "not sure", "probably", "might be"
    };
    int hedgeCount = countOccurrences(answer, hedgingWords);
    if (hedgeCount > 2) {
        result.score -= 10;
        feedback.push_back("Try to speak more confidently. Avoid hedging language like 'I think' or 'maybe'.");
        if (result.weakness.empty()) result.weakness = "Lacks confidence in response";
    }

    // 5. Relevance check (answer relates to question)
    std::string qLower = toLower(question);
    std::string aLower = toLower(answer);
    // Extract key nouns from question
    std::vector<std::string> questionWords;
    std::stringstream qss(qLower);
    std::string qword;
    while (qss >> qword) {
        if (qword.length() > 3) {
            questionWords.push_back(qword);
        }
    }
    int relevanceCount = 0;
    for (const auto& qw : questionWords) {
        if (aLower.find(qw) != std::string::npos) {
            relevanceCount++;
        }
    }
    if (relevanceCount < 2 && questionWords.size() > 2) {
        result.score -= 5;
        feedback.push_back("Make sure your answer directly addresses the question asked.");
        if (result.weakness.empty()) result.weakness = "Answer could be more relevant";
    } else if (relevanceCount > 3) {
        result.score += 5;
        feedback.push_back("Good focus on the question asked.");
    }

    // Cap score
    if (result.score > 100) result.score = 100;
    if (result.score < 0) result.score = 0;

    // Set defaults if not set
    if (result.strength.empty()) result.strength = "Provided an answer";
    if (result.weakness.empty()) result.weakness = "Could add more specific examples";

    // Build feedback string
    if (feedback.empty()) {
        result.feedback = "Good answer! Keep practicing to improve.";
    } else {
        result.feedback = "";
        for (size_t i = 0; i < feedback.size(); ++i) {
            if (i > 0) result.feedback += " ";
            result.feedback += feedback[i];
        }
    }

    return result;
}

/**
 * Main function - CLI interface for answer evaluation.
 * Usage: ./interview_evaluator "question" "answer"
 */
int main(int argc, char* argv[]) {
    std::string question, answer;

    if (argc >= 3) {
        question = argv[1];
        answer = argv[2];
    } else {
        std::cout << "Enter the interview question: ";
        std::getline(std::cin, question);
        std::cout << "Enter the candidate's answer: ";
        std::getline(std::cin, answer);
    }

    if (question.empty() || answer.empty()) {
        std::cerr << "Error: Both question and answer are required." << std::endl;
        return 1;
    }

    EvaluationResult result = evaluateAnswer(question, answer);

    std::cout << "\n========== EVALUATION RESULT ==========\n";
    std::cout << "Score: " << result.score << "/100\n";
    std::cout << "Feedback: " << result.feedback << "\n";
    std::cout << "Strength: " << result.strength << "\n";
    std::cout << "Weakness: " << result.weakness << "\n";
    std::cout << "======================================\n";

    return 0;
}
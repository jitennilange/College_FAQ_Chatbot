
from flask import Flask, render_template, request, jsonify
import json
import nltk
import re

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

app = Flask(__name__)

# Download required NLTK data
nltk.download("punkt", quiet=True)
nltk.download("punkt_tab", quiet=True)
nltk.download("stopwords", quiet=True)

from nltk.corpus import stopwords
from nltk.tokenize import word_tokenize

stop_words = set(stopwords.words("english"))

# Load FAQ data
with open("data/faqs.json", "r", encoding="utf-8") as file:
    faqs = json.load(file)

questions = [faq["question"] for faq in faqs]

# Text preprocessing
def preprocess_text(text):
    text = text.lower()
    text = re.sub(r"[^a-zA-Z\s]", "", text)
    tokens = word_tokenize(text)

    cleaned_words = [
        word for word in tokens
        if word not in stop_words
    ]

    return " ".join(cleaned_words)


# Prepare FAQ questions
processed_questions = [
    preprocess_text(question)
    for question in questions
]

vectorizer = TfidfVectorizer()
faq_vectors = vectorizer.fit_transform(processed_questions)


# Find the best matching answer
def get_answer(user_question):
    processed_user_question = preprocess_text(user_question)

    if not processed_user_question.strip():
        return "Please enter a valid question."

    user_vector = vectorizer.transform(
        [processed_user_question]
    )

    similarity_scores = cosine_similarity(
        user_vector, faq_vectors
    )

    best_match_index = similarity_scores.argmax()
    best_score = similarity_scores[0][best_match_index]
    print("User Question:", user_question)
    print("Matched FAQ:", faqs[best_match_index]["question"])
    print("Similarity Score:", best_score)

    if best_score < 0.20:
        return "Sorry, I don't understand your question. Please ask something related to college."

    matched_answer = faqs[best_match_index]["answer"]

    print("Matched Answer:", matched_answer)

    return matched_answer


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/chat", methods=["POST"])
def chat():
    data = request.get_json()
    user_question = data.get("message", "")

    answer = get_answer(user_question)

    return jsonify({"response": answer})


if __name__ == "__main__":
    app.run(debug=True)

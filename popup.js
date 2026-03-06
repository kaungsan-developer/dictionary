// api to get random words
const WORDS_API = "https://random-word-api.herokuapp.com/word?number=5";

// Fetch word definition and other details from  API
async function getWordData(word) {
  try {
    const res = await fetch(
      `https://freedictionaryapi.com/api/v1/entries/en/${word}`,
    );
    const data = await res.json();

    if (!data.entries || data.entries.length === 0) {
      return {
        word,
        pos: "No part of speech available",
        definition: "No definition available",
        example: "No example available",
        quote: "No quote available",
      };
    }
    const pos = data.entries[0].partOfSpeech ?? "No part of speech available";
    const definition =
      data.entries[0].senses[0].definition ?? "No definition available";
    const example =
      data.entries[0].senses[0].examples[0] ?? "No example available";
    const quote =
      data.entries[0].senses[0].quotes[0]?.text ?? "No quote available";

    const wordData = {
      word,
      pos,
      definition,
      example,
      quote,
    };

    return wordData;
  } catch (error) {
    document.getElementById("word").textContent =
      "Something went wrong. Please try again.";
  }
}

// Pick a random word from API and fetch all data
async function fetchRandomWords() {
  chrome.storage.local.get("wordDataArray", async (result) => {
    if (result.wordDataArray) {
      displayRandomWords(result.wordDataArray);
    } else {
      chrome.storage.local.remove("wordDataArray"); // Clear old data
      try {
        const wordRes = await fetch(WORDS_API);
        const words = await wordRes.json();
        const wordDataArray = await Promise.all(
          words.map((word) => getWordData(word)),
        );
        chrome.storage.local.set({ wordDataArray }); // Store data in local storage

        displayRandomWords(wordDataArray);
      } catch (error) {
        document.getElementById("word").textContent =
          "Something went wrong. Please try again.";
      }
    }
  });
}

function displayRandomWords(wordDataArray) {
  const listContainer = document.getElementById("word");

  // Clear previous content
  listContainer.innerHTML = "";

  // Create a list item for each word
  wordDataArray.forEach((wordData, index) => {
    const li = document.createElement("li");

    // Word title
    const title = document.createElement("strong");
    title.textContent = `${index + 1}. ${wordData.word} (${wordData.pos})`;
    li.appendChild(title);

    // Definition
    const def = document.createElement("p");
    def.style.margin = "5px 0";
    def.textContent = `Definition: ${wordData.definition}`;
    li.appendChild(def);

    // Example
    const example = document.createElement("p");
    example.style.margin = "5px 0";
    example.style.fontStyle = "italic";
    example.textContent = `Example: ${wordData.example}`;
    li.appendChild(example);

    // Quote
    const quote = document.createElement("p");
    quote.style.margin = "5px 0";
    quote.style.color = "#555";
    quote.textContent = `Quote: "${wordData.quote}"`;
    li.appendChild(quote);

    const speakBtn = createSpeakButton(wordData.word);
    li.appendChild(speakBtn);
    // Append li to the container
    listContainer.appendChild(li);
  });
}

function displaySearchedWord(wordData) {
  const searchContainer = document.getElementById("display-search-word");
  searchContainer.innerHTML = ""; // Clear previous search result

  const title = document.createElement("h2");
  title.textContent = `${wordData.word} (${wordData.pos})`;
  searchContainer.appendChild(title);

  const def = document.createElement("p");
  def.textContent = `Definition: ${wordData.definition}`;
  searchContainer.appendChild(def);

  const example = document.createElement("p");
  example.style.fontStyle = "italic";
  example.textContent = `Example: ${wordData.example}`;
  searchContainer.appendChild(example);

  const quote = document.createElement("p");
  quote.style.color = "#555";
  quote.textContent = `Quote: "${wordData.quote}"`;
  searchContainer.appendChild(quote);

  const speakBtn = createSpeakButton(wordData.word);
  searchContainer.appendChild(speakBtn);

  searchContainer.style.borderBottom = "2px solid #ccc";
  searchContainer.style.marginBottom = "15px";
  searchContainer.style.paddingBottom = "10px";
}

// Refresh button
document.getElementById("refresh").addEventListener("click", async () => {
  chrome.storage.local.remove("wordDataArray"); // Clear old data
  const word = await fetchRandomWords();
});

document.getElementById("search-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const searchInput = document.getElementById("search-input");
  const searchWord = searchInput.value.trim();
  if (searchWord) {
    const wordData = await getWordData(searchWord);
    displaySearchedWord(wordData); // Display the searched word
    searchInput.value = ""; // Clear input after search
  }
});
let slower = false;
function wordReader(word) {
  const speech = new SpeechSynthesisUtterance(word);
  speech.lang = "en-US";
  speech.rate = slower ? 0.6 : 1;
  speech.pitch = 0.9;
  speech.volume = 1;

  speechSynthesis.speak(speech);
  slower = !slower;
}

function createSpeakButton(word) {
  const speakBtn = document.createElement("button");
  speakBtn.textContent = "speak";
  speakBtn.style.marginTop = "5px";
  speakBtn.style.cursor = "pointer";
  speakBtn.addEventListener("click", () => wordReader(word));

  return speakBtn;
}

// Initial fetch of random words when popup opens
fetchRandomWords();

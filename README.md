# Student Learning Assistant

Study a concept, turn it into notes, practise with a quiz and plan your next revision session. The app includes 30 offline computer science lessons with English explanations and short Telugu recaps written in English letters.

**Ganesh Yadav** · Prompt Engineering & ChatGPT · Community Service Project (major project)

![Concept Explainer showing the built-in inheritance lesson with an Animal and Dog example and a Telugu recap](docs/demo.png)

## Try the example

1. Choose **Code → Download ZIP** on GitHub. Extract the archive and open **index.html**.
2. Ask `Java lo inheritance ante enti?` on the dashboard and choose **Explain**.
3. Read the **Animal** and **Dog** example, then try **Take quiz**. Look for the **Built-in lesson** label to see where the explanation came from.
4. Use **Plan revision** to revisit the topic later.

See the [Windows quick start](START_HERE.txt) and [presentation guide](VIVA.txt).

## Open the project

Extract the ZIP before opening **index.html** in a modern browser. All four core modules, artwork and fonts are included. No build command is required. The hosted app and the extracted copy keep independent browser data.

| Module | Try this | What the app does |
| --- | --- | --- |
| Concept Explainer | Type “What is machine learning?” | Shows a definition, example, key ideas and a Telugu recap in English letters. The format selector also offers an exam version. |
| Notes Generator | Choose Data Structures and Questions & answers | Organizes the lesson as revision questions. Save an edited copy or download the text. |
| Quiz Generator | Select DBMS and five questions | Presents one question at a time, explains the key and builds a retry list from wrong answers. |
| Study Planner | Enter 3 topics, choose 5 days and 60 minutes | Distributes topics over selected days, uses spare days for recall and tracks completed sessions. A new plan starts a new checklist. |

Use **Browse topics** to see 30 lessons in artificial intelligence, data structures, databases, operating systems, computer networks and programming. Each lesson has three authored questions and two more generated from examples and definitions. The daily dashboard question uses the authored pool.

## How an answer is selected

- An exact lesson title, known alias or supported short question returns prepared course material. The app recognizes some common English and Roman Telugu request phrases. There is no general Telugu translation engine.
- Pasted material takes priority. Offline explanation and note modes select sentences directly from that material. The quiz masks terms and uses other words in the passage as distractors. Use several complete sentences. If the text is too short, add more material or request fewer questions.
- For a new subject, choose **Use AI** or enter an unmatched topic. Choose an available model to run the study prompt. Use **View prompt** to review the instructions and optionally copy them to ChatGPT in a separate tab. The app cannot read your ChatGPT conversations.
- Follow-ups about examples and the Telugu recap are available for built-in lessons. Other follow-ups use the current topic and answer as AI context. Check the source label and verify important claims before relying on them.

## Optional AI routes

### On-device generation

Select **Download & generate** for Qwen2.5 0.5B. The app loads Transformers.js 3.8.1 from jsDelivr and the quantized model from Hugging Face after selection. Allow about 550 MB of network data and sufficient RAM. The model runs in a browser worker. The browser may cache some files, and keeping the tab open reuses the loaded model. A later visit can require another download. The Python launcher below is useful when local file URLs restrict workers.

The small model works best on short English questions. Input is limited to 3,500 tokens including instructions and output to 720 new tokens. Long answers may end early. For Qwen quizzes the app first requests a short passage and then builds missing-word questions locally. Other AI options return a quiz as structured data. The app checks the shape, question count and answer keys. Those checks do not verify factual accuracy. Compatible browsers can also offer their own language model with separate download requirements.

### Python launcher and local Ollama

1. Use Python 3.10 or later. Open a terminal in the extracted folder. On Windows enter `py study_server.py`. On macOS or Linux enter `python3 study_server.py`. No pip packages are needed.
2. The browser opens [the laptop app](http://127.0.0.1:8501/). Leave the terminal open. Choose another port with `--port 8502` if needed. Press Ctrl + C to stop.
3. To use Ollama, start the service locally and install a text model supported on your device. Check `ollama list`. Select **Use AI**, choose an installed local model and click **Run locally**. The launcher queries the loopback service on port 11434. Check your own Ollama configuration before using private material.

### OpenAI API

The laptop launcher has an optional OpenAI Responses API adapter. This requires an OpenAI API key and can incur API charges. It is disabled in the hosted version and in the default Python session.

1. Start `py study_server.py --openai` from a terminal. The launcher reads an existing `OPENAI_API_KEY` environment variable or prompts for a hidden key in the terminal. Keep credentials out of the project, browser fields and shared files. A blank response skips setup.
2. In the launched app, enter a topic, choose **Use AI** and review the prompt. Choose **Generate with OpenAI** only if you intend to send the topic, supplied text and any follow-up context to OpenAI. The launcher uses `gpt-4.1-mini` by default. `OPENAI_MODEL` can select another compatible text model.
3. The adapter makes a server-side HTTPS request with `store` set to false. The app receives the model name and answer. Stopping an online request in the browser may leave the server completing its request.

## Data and limits

Saved items, the active plan, the dashboard answer, settings and up to 40 other recent results use local browser storage. They may include pasted text. History can be disabled or cleared in Settings. Saved items can be deleted individually. A browser refresh discards unsaved drafts and unfinished quizzes. Private browsing or device settings can restrict storage. Download anything you need before clearing data. Avoid confidential material.

## Project layout

| File | Purpose |
| --- | --- |
| `index.html` and `styles.css` | Page shell, keyboard focus and responsive design |
| `app.js` | Module screens, form validation, actions, progress and downloads |
| `study.js` | Topic matching, extracts, practice questions, prompts, scores and scheduling |
| `lessons.js` | Offline content and question keys |
| `answers.js` | Optional browser worker, browser model and Ollama requests |
| `study_server.py` | Loopback-only launcher, OpenAI and Ollama adapters |
| `icons.js` and `assets/` | Line icons, original SVG artwork and DM Sans with the included font license |
| `tests/` | Automated study and server tests |

## Run tests

From the extracted folder, use Node.js 18 or later and Python 3.10 or later.

```sh
node --test tests/study.test.js
python -B -m unittest discover -s tests -v
```

The tests run without paid calls. They include simulations for the optional OpenAI and Ollama services. The browser model and download behaviour depend on the computer and network, so check the intended demonstration device before presenting.

## Implementation references

- [OpenAI quickstart](https://developers.openai.com/api/docs/quickstart)
- [OpenAI text generation](https://developers.openai.com/api/docs/guides/text)
- [GPT-4.1 mini](https://developers.openai.com/api/docs/models/gpt-4.1-mini)
- [Qwen2.5 ONNX model](https://huggingface.co/onnx-community/Qwen2.5-0.5B-Instruct)
- [Transformers.js](https://huggingface.co/docs/transformers.js/v3.8.1/en/installation)
- [Ollama model API](https://docs.ollama.com/api/tags)

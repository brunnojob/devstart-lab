import { challenges, type Challenge } from '../data/challenges';
import type { Language } from '../lib/i18n';

const copy = {
  pt: {
    easy: 'Iniciante', medium: 'Intermediário', hard: 'Desafio',
    task: 'Escolher desafio', case: 'Caso de teste', answer: 'Sua saída em JSON',
    placeholder: 'Ex.: [0, 1], 4 ou true', run: 'Testar saída', download: 'Baixar testes em Python',
    reveal: 'Ver saída esperada', hint: 'Ver dica', input: 'Entrada', output: 'Saída esperada',
    python: 'Implemente solve no arquivo baixado e rode python3 nome-do-arquivo.py.',
    practice: 'Problema relacionado no LeetCode ↗',
    passed: 'Caso passou.', failed: 'Caso falhou. Confira a entrada e tente outra saída.',
    invalid: 'Digite um valor JSON válido, como [0, 1], 4 ou true.',
  },
  en: {
    easy: 'Beginner', medium: 'Intermediate', hard: 'Challenge',
    task: 'Choose a challenge', case: 'Test case', answer: 'Your JSON output',
    placeholder: 'E.g. [0, 1], 4 or true', run: 'Check output', download: 'Download Python tests',
    reveal: 'Show expected output', hint: 'Show hint', input: 'Input', output: 'Expected output',
    python: 'Implement solve in the downloaded file and run python3 filename.py.',
    practice: 'Related LeetCode problem ↗',
    passed: 'Case passed.', failed: 'Case failed. Check the input and try a different output.',
    invalid: 'Enter valid JSON, such as [0, 1], 4 or true.',
  },
} as const;

type Verdict = 'passed' | 'failed' | 'invalid';
const levels = ['easy', 'medium', 'hard'] as const;

function pythonExercise(challenge: Challenge, language: Language): string {
  const fixtures = JSON.stringify(challenge.cases);
  const instruction = language === 'pt'
    ? '# Implemente solve e execute este arquivo com Python 3.'
    : '# Implement solve and run this file with Python 3.';
  return `# ${challenge.title[language]}
# ${challenge.prompt[language]}
${instruction}
import json
import unittest


def solve(${challenge.parameters}):
    raise NotImplementedError


CASES = json.loads(${JSON.stringify(fixtures)})


class ChallengeTests(unittest.TestCase):
    def test_examples(self):
        for number, case in enumerate(CASES, start=1):
            with self.subTest(case=number, args=case["args"]):
                actual = solve(*case["args"])
                self.assertEqual(json.dumps(actual), json.dumps(case["expected"]))


if __name__ == "__main__":
    unittest.main(verbosity=2)
`;
}

export function mountChallengeLab(root: HTMLElement, initialLanguage: Language) {
  root.innerHTML = `
    <div class="lab-controls">
      <label><span id="lab-task-label"></span><select id="lab-task"></select></label>
      <label><span id="lab-case-label"></span><select id="lab-case"></select></label>
    </div>
    <div class="lab-workspace">
      <div class="lab-brief">
        <p id="lab-topic" class="lab-topic"></p>
        <h3 id="lab-title"></h3>
        <p id="lab-prompt"></p>
        <p id="lab-python"></p>
        <div class="lab-links">
          <button type="button" id="lab-download" class="save-button"></button>
          <a id="lab-related" class="inline-link" target="_blank" rel="noopener noreferrer"></a>
        </div>
        <details id="lab-hint-details"><summary id="lab-hint-label"></summary><p id="lab-hint"></p></details>
      </div>
      <div class="lab-console">
        <div class="lab-console-header"><span id="lab-input-label"></span><code>solve()</code></div>
        <pre><code id="lab-input"></code></pre>
        <label for="lab-answer" id="lab-answer-label"></label>
        <input id="lab-answer" type="text" maxlength="2048" autocomplete="off" spellcheck="false">
        <button type="button" id="lab-run" class="button primary"></button>
        <p class="lab-verdict" id="lab-verdict" role="status" aria-atomic="true"></p>
        <details id="lab-expected-details">
          <summary id="lab-reveal"></summary>
          <pre><code id="lab-expected"></code></pre>
        </details>
      </div>
    </div>`;

  function find<T extends HTMLElement = HTMLElement>(id: string): T {
    return root.querySelector<T>(`#lab-${id}`)!;
  }

  const task = find<HTMLSelectElement>('task');
  const testCase = find<HTMLSelectElement>('case');
  const answer = find<HTMLInputElement>('answer');
  const related = find<HTMLAnchorElement>('related');
  const hint = find<HTMLDetailsElement>('hint-details');
  const expected = find<HTMLDetailsElement>('expected-details');
  const feedback = find('verdict');

  let language = initialLanguage;
  let challenge = challenges[0];
  let verdict: Verdict | undefined;
  const currentCase = () => challenge.cases[Number(testCase.value)];

  function showFeedback() {
    feedback.textContent = verdict ? copy[language][verdict] : '';
    feedback.dataset.result = verdict ?? '';
    answer.setAttribute('aria-invalid', String(verdict === 'invalid'));
  }

  function showCase() {
    find('input').textContent = `solve(${currentCase().args.map((arg) => JSON.stringify(arg)).join(', ')})`;
    find('expected').textContent = JSON.stringify(currentCase().expected);
    expected.open = false;
    answer.value = '';
    verdict = undefined;
    showFeedback();
  }

  function showChallenge() {
    testCase.replaceChildren(...challenge.cases.map((_, index) => new Option(String(index + 1), String(index))));
    related.href = `https://leetcode.com/problems/${challenge.leetcode}/`;
    hint.open = false;
    showCase();
    setLanguage(language);
  }

  function setLanguage(nextLanguage: Language) {
    language = nextLanguage;
    const labels = copy[language];
    const groups = levels.map((level) => {
      const group = document.createElement('optgroup');
      group.label = labels[level];
      for (const entry of challenges.filter((item) => item.level === level))
        group.append(new Option(entry.title[language], entry.id));
      return group;
    });
    task.replaceChildren(...groups);
    task.value = challenge.id;
    for (const [id, value] of Object.entries({
      'task-label': labels.task, 'case-label': labels.case, 'answer-label': labels.answer,
      run: labels.run, download: labels.download, reveal: labels.reveal, 'hint-label': labels.hint,
      'input-label': labels.input, python: labels.python, related: labels.practice,
      topic: `${challenge.topic[language]} / ${labels[challenge.level]}`,
      title: challenge.title[language], prompt: challenge.prompt[language], hint: challenge.hint[language],
    })) {
      find(id).textContent = value;
    }
    answer.placeholder = labels.placeholder;
    find('expected').setAttribute('aria-label', labels.output);
    showFeedback();
  }

  function checkAnswer() {
    try {
      const parsed: unknown = JSON.parse(answer.value);
      verdict = JSON.stringify(parsed) === JSON.stringify(currentCase().expected) ? 'passed' : 'failed';
    } catch {
      verdict = 'invalid';
    }
    showFeedback();
  }

  task.addEventListener('change', () => {
    challenge = challenges.find((entry) => entry.id === task.value) ?? challenges[0];
    showChallenge();
  });
  testCase.addEventListener('change', showCase);
  answer.addEventListener('input', () => {
    verdict = undefined;
    showFeedback();
  });
  answer.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.isComposing) checkAnswer();
  });
  find('run').addEventListener('click', checkAnswer);
  find('download').addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([pythonExercise(challenge, language)], { type: 'text/x-python' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `${challenge.id}.py`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  showChallenge();
  return setLanguage;
}

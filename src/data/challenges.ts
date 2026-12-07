type Bilingual = { pt: string; en: string };
type Value = string | number | boolean | null | Value[];

export type Challenge = {
  id: string;
  topic: Bilingual;
  level: 'easy' | 'medium' | 'hard';
  title: Bilingual;
  prompt: Bilingual;
  hint: Bilingual;
  parameters: string;
  cases: readonly { args: Value[]; expected: Value }[];
  leetcode: string;
};

export const challenges: readonly Challenge[] = [
  {
    id: 'pair-for-the-trip',
    topic: { pt: 'Mapa', en: 'Hash map' },
    level: 'easy',
    title: { pt: 'Dupla para a viagem', en: 'A pair for the trip' },
    prompt: { pt: 'Cada número é o preço de um item da viagem. Encontre dois índices distintos cujos preços somam o orçamento. Retorne os índices em ordem crescente ou [] se não houver par. Há no máximo um par válido.', en: 'Each number is a price for a trip item. Find two distinct indices whose prices add up to the budget. Return the indices in ascending order or [] if no pair exists. There is at most one valid pair.' },
    hint: { pt: 'Para cada preço, procure o valor que falta entre os preços já vistos.', en: 'For each price, look for the missing amount among the prices you have already seen.' },
    parameters: 'prices, budget',
    cases: [
      { args: [[6, 12, 9, 4], 13], expected: [2, 3] },
      { args: [[8, 8], 16], expected: [0, 1] },
      { args: [[4], 8], expected: [] },
    ],
    leetcode: 'two-sum',
  },
  {
    id: 'workshop-inventory',
    topic: { pt: 'Conjunto', en: 'Set' },
    level: 'easy',
    title: { pt: 'Inventário da oficina', en: 'Workshop inventory' },
    prompt: { pt: 'A lista contém os códigos das ferramentas registradas no fim do turno. Retorne true se algum código aparecer mais de uma vez. Maiúsculas e minúsculas são distintas.', en: 'The list contains tool codes recorded at the end of a shift. Return true if a code appears more than once. Uppercase and lowercase are distinct.' },
    hint: { pt: 'Compare o tamanho da lista ao tamanho de um conjunto com os mesmos códigos.', en: 'Compare the length of the list with the size of a set containing the same codes.' },
    parameters: 'codes',
    cases: [
      { args: [['A3', 'B2', 'A3']], expected: true },
      { args: [['A3', 'a3']], expected: false },
      { args: [[]], expected: false },
    ],
    leetcode: 'contains-duplicate',
  },
  {
    id: 'rehearsal-cues',
    topic: { pt: 'Pilha', en: 'Stack' },
    level: 'easy',
    title: { pt: 'Marcações de ensaio', en: 'Rehearsal cues' },
    prompt: { pt: 'O roteiro usa (), [] e {} para abrir e fechar marcações de cena. Retorne true se cada fechamento corresponder à última abertura ainda pendente e se todas as marcações forem fechadas. O roteiro vazio é válido.', en: 'The script uses (), [] and {} to open and close scene cues. Return true if every closing symbol matches the latest open cue and all cues are closed. An empty script is valid.' },
    hint: { pt: 'Empilhe as aberturas e consulte o topo da pilha a cada fechamento.', en: 'Push opening symbols onto a stack and check its top on each closing symbol.' },
    parameters: 'script',
    cases: [
      { args: ['{[()]}'], expected: true },
      { args: ['([)]'], expected: false },
      { args: [')'], expected: false },
      { args: [''], expected: true },
    ],
    leetcode: 'valid-parentheses',
  },
  {
    id: 'locker-location',
    topic: { pt: 'Busca binária', en: 'Binary search' },
    level: 'easy',
    title: { pt: 'Armário de retirada', en: 'Pickup locker' },
    prompt: { pt: 'Os números dos armários estão ordenados e são únicos. Encontre o índice, começando em zero, do número procurado. Retorne -1 se ele não existir. Procure uma solução em O(log n).', en: 'Locker numbers are sorted and unique. Find the zero-based index of the requested number. Return -1 if it does not exist. Aim for O(log n).' },
    hint: { pt: 'Compare o alvo ao elemento do meio e descarte metade da busca.', en: 'Compare the target with the middle element and discard half of the search range.' },
    parameters: 'lockers, target',
    cases: [
      { args: [[2, 5, 8, 14, 19], 14], expected: 3 },
      { args: [[2, 5, 8, 14, 19], 1], expected: -1 },
      { args: [[3], 3], expected: 0 },
    ],
    leetcode: 'binary-search',
  },
  {
    id: 'community-radio',
    topic: { pt: 'Janela deslizante', en: 'Sliding window' },
    level: 'medium',
    title: { pt: 'Grade da rádio comunitária', en: 'Community radio schedule' },
    prompt: { pt: 'Cada letra representa um programa na grade da rádio. Calcule o comprimento do maior trecho contínuo sem repetir programa. Para uma grade vazia, retorne 0.', en: 'Each letter represents a program in the radio schedule. Find the length of the longest contiguous stretch without a repeated program. Return 0 for an empty schedule.' },
    hint: { pt: 'Ao encontrar uma repetição dentro da janela, avance seu início para depois da ocorrência anterior.', en: 'When a program repeats inside the window, move the start past its previous occurrence.' },
    parameters: 'schedule',
    cases: [
      { args: ['ABCBD'], expected: 3 },
      { args: ['ABBA'], expected: 2 },
      { args: ['DDDD'], expected: 1 },
      { args: [''], expected: 0 },
    ],
    leetcode: 'longest-substring-without-repeating-characters',
  },
  {
    id: 'shared-studio',
    topic: { pt: 'Ordenação', en: 'Sorting' },
    level: 'medium',
    title: { pt: 'Reservas de estúdio', en: 'Studio bookings' },
    prompt: { pt: 'Cada reserva é um intervalo [início, fim] em minutos. Una reservas sobrepostas ou que se tocam. Devolva os intervalos resultantes em ordem de início.', en: 'Each booking is an interval [start, end] in minutes. Merge overlapping or touching bookings. Return the resulting intervals sorted by start time.' },
    hint: { pt: 'Ordene por início e compare cada nova reserva com a última que você guardou.', en: 'Sort by start time and compare each new booking with the last one you kept.' },
    parameters: 'bookings',
    cases: [
      { args: [[[80, 120], [20, 60], [50, 80]]], expected: [[20, 120]] },
      { args: [[[10, 90], [30, 60], [100, 110]]], expected: [[10, 90], [100, 110]] },
      { args: [[]], expected: [] },
    ],
    leetcode: 'merge-intervals',
  },
  {
    id: 'night-route',
    topic: { pt: 'Programação dinâmica', en: 'Dynamic programming' },
    level: 'medium',
    title: { pt: 'Rota dos pontos de coleta', en: 'Collection route' },
    prompt: { pt: 'Cada ponto da rota oferece uma quantidade não negativa de doações. Você pode visitar quaisquer pontos, desde que não visite dois vizinhos. Retorne o máximo de doações possível.', en: 'Each stop offers a nonnegative number of donations. You may visit any stops as long as you never visit adjacent ones. Return the maximum number of donations.' },
    hint: { pt: 'Em cada posição, compare pular o ponto com somá-lo ao melhor total de duas posições atrás.', en: 'At each position, compare skipping the stop with adding it to the best total from two positions back.' },
    parameters: 'donations',
    cases: [
      { args: [[6, 9, 4, 7]], expected: 16 },
      { args: [[8, 1, 1, 8]], expected: 16 },
      { args: [[0]], expected: 0 },
    ],
    leetcode: 'house-robber',
  },
  {
    id: 'seedling-watering',
    topic: { pt: 'Dois ponteiros', en: 'Two pointers' },
    level: 'hard',
    title: { pt: 'Água para as mudas', en: 'Water for seedlings' },
    prompt: { pt: 'O terreno tem barras de largura 1 com alturas inteiras não negativas. Depois da chuva, a água fica entre barras mais altas. Retorne o volume total armazenado.', en: 'The ground is represented by width-one bars of nonnegative integer heights. After rain, water stays between taller bars. Return the total trapped volume.' },
    hint: { pt: 'Em cada posição, o nível da água é limitado pelo menor dos máximos à esquerda e à direita.', en: 'At each position, water height is limited by the smaller of the left and right maxima.' },
    parameters: 'heights',
    cases: [
      { args: [[3, 0, 2, 0, 4]], expected: 7 },
      { args: [[1, 2, 3]], expected: 0 },
      { args: [[2, 0, 2, 0, 2]], expected: 4 },
    ],
    leetcode: 'trapping-rain-water',
  },
];

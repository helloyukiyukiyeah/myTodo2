
// ToDoの追加・完了・削除・教科別分類
// 保存先は、このブラウザ内のlocalStorageです。

const STORAGE_KEY = 'class-todo-items-v1';

// HTML要素の取得
const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const subjectSelect = document.getElementById('subject-select');
const prioritySelect = document.getElementById('priority-select');
const list = document.getElementById('todo-list');
const emptyMessage = document.getElementById('empty-message');

// 教科一覧
const SUBJECTS = [
  '国語',
  '数学',
  '英語',
  '理科',
  '社会',
  'その他'
];

// 優先順位の設定
const PRIORITIES = ['高', '中', '低'];

// 優先順位とCSSクラスの対応
const PRIORITY_CLASSES = {
  '高': 'priority-high',
  '中': 'priority-medium',
  '低': 'priority-low'
};

// 保存データの読み込み
let todos = loadTodos();

// 初期表示
render();


// ----------------------------------
// ToDoの追加
// ----------------------------------

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const text = input.value.trim();

  // 空欄の場合は追加しない
  if (!text) return;

  // 新しいToDoを作成
  const newTodo = {
    id: createId(),
    text: text,
    subject: subjectSelect.value,
    priority: prioritySelect.value,
    completed: false
  };

  // 配列に追加
  todos.push(newTodo);

  // 保存して画面を更新
  saveAndRender();

  // 入力欄をリセット
  input.value = '';
  input.focus();
});


// ----------------------------------
// IDの作成
// ----------------------------------

function createId() {
  if (crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return Date.now().toString() + Math.random().toString(36).slice(2);
}


// ----------------------------------
// ToDoデータの読み込み
// ----------------------------------

function loadTodos() {
  try {
    const stored = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || '[]'
    );

    if (!Array.isArray(stored)) {
      return [];
    }

    // 古いデータにも対応する
    return stored
      .filter(todo =>
        todo &&
        typeof todo === 'object' &&
        typeof todo.text === 'string'
      )
      .map(todo => ({
        id: todo.id || createId(),
        text: todo.text,
        subject: SUBJECTS.includes(todo.subject)
          ? todo.subject
          : 'その他',
        priority: PRIORITIES.includes(todo.priority)
          ? todo.priority
          : '中',
        completed: Boolean(todo.completed)
      }));

  } catch {
    return [];
  }
}


// ----------------------------------
// データの保存と画面更新
// ----------------------------------

function saveAndRender() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(todos)
  );

  render();
}


// ----------------------------------
// ToDo一覧の表示
// ----------------------------------

function render() {

  // 前回の表示を消去
  list.replaceChildren();

  // 教科ごとのToDoを分類
  const groupedTodos = {};

  SUBJECTS.forEach(subject => {
    groupedTodos[subject] = todos.filter(
      todo => todo.subject === subject
    );
  });

  // 全体にToDoがない場合
  emptyMessage.hidden = todos.length > 0;

  // 各教科のグループを作成
  SUBJECTS.forEach(subject => {

    // 教科グループ
    const group = document.createElement('section');
    group.className = 'subject-group';

    // 教科名の見出し
    const heading = document.createElement('h3');
    heading.className = 'subject-heading';
    heading.textContent = subject;

    // 教科ごとのリスト
    const subjectList = document.createElement('ul');
    subjectList.className = 'subject-list';

    const subjectTodos = groupedTodos[subject];

    // ToDoがない場合
    if (subjectTodos.length === 0) {

      const empty = document.createElement('p');
      empty.className = 'subject-empty';
      empty.textContent = 'ToDoはありません。';

      group.append(heading, empty);

    } else {

      // 教科に属するToDoを表示
      subjectTodos.forEach(todo => {

        const item = createTodoItem(todo);

        subjectList.append(item);

      });

      group.append(heading, subjectList);
    }

    list.append(group);

  });
}


// ----------------------------------
// ToDo項目の作成
// ----------------------------------

function createTodoItem(todo) {

  const item = document.createElement('li');

  item.className =
    'todo-item' + (todo.completed ? ' completed' : '');

  // 完了チェックボックス
  const check = document.createElement('input');

  check.type = 'checkbox';
  check.checked = Boolean(todo.completed);

  check.setAttribute(
    'aria-label',
    todo.text + 'を完了にする'
  );

  check.addEventListener('change', () => {

    todo.completed = check.checked;

    saveAndRender();

  });


  // ToDoの内容
  const text = document.createElement('span');

  text.className = 'todo-text';
  text.textContent = todo.text;


  // 優先順位タグ
  const priorityTag = document.createElement('span');

  priorityTag.className =
    'priority-tag ' + PRIORITY_CLASSES[todo.priority];

  priorityTag.textContent = todo.priority;

  priorityTag.setAttribute(
    'aria-label',
    '優先順位：' + todo.priority
  );


  // 削除ボタン
  const deleteButton = document.createElement('button');

  deleteButton.type = 'button';
  deleteButton.className = 'delete-button';
  deleteButton.textContent = '削除';

  deleteButton.setAttribute(
    'aria-label',
    todo.text + 'を削除'
  );

  deleteButton.addEventListener('click', () => {

    todos = todos.filter(
      currentTodo => currentTodo.id !== todo.id
    );

    saveAndRender();

  });


  // 項目を組み立てる
  item.append(
    check,
    text,
    priorityTag,
    deleteButton
  );

  return item;
}

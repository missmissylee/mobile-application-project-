import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.1.0/firebase-app.js';
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'https://www.gstatic.com/firebasejs/11.1.0/firebase-auth.js';
import {
  getFirestore,
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  deleteDoc,
  doc,
  updateDoc,
} from 'https://www.gstatic.com/firebasejs/11.1.0/firebase-firestore.js';
import { firebaseConfig } from './firebase-config.js';

// Register service worker for PWA features
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/mobile-app/sw.js').catch((error) => {
    console.warn('Service worker registration failed', error);
  });
}

// Initialize Firebase
const firebaseApp = initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);
const db = getFirestore(firebaseApp);

// UI elements
const authViewElement = document.getElementById('authView');
const appViewElement = document.getElementById('appView');
const signOutButtonElement = document.getElementById('signOutBtn');
const authFormElement = document.getElementById('authForm');
const emailInputElement = document.getElementById('email');
const passwordInputElement = document.getElementById('password');
const googleButtonElement = document.getElementById('googleBtn');
const itemFormElement = document.getElementById('itemForm');
const itemTitleInputElement = document.getElementById('itemTitle');
const itemNoteInputElement = document.getElementById('itemNote');
const itemListElement = document.getElementById('itemList');
const factButtonElement = document.getElementById('factBtn');
const factTextElement = document.getElementById('factText');

let unsubscribeItemsListener = null;

function setAppVisible(isVisible) {
  if (isVisible) {
    authViewElement.setAttribute('hidden', '');
    appViewElement.removeAttribute('hidden');
    signOutButtonElement.removeAttribute('hidden');
  } else {
    appViewElement.setAttribute('hidden', '');
    authViewElement.removeAttribute('hidden');
    signOutButtonElement.setAttribute('hidden', '');
  }
}

// Auth state observer
onAuthStateChanged(auth, (user) => {
  if (user) {
    setAppVisible(true);
    attachItemsListener(user.uid);
  } else {
    setAppVisible(false);
    detachItemsListener();
    itemListElement.innerHTML = '';
  }
});

// Sign in / sign up form
authFormElement.addEventListener('submit', async (event) => {
  event.preventDefault();
  const email = emailInputElement.value.trim();
  const password = passwordInputElement.value;
  if (!email || !password) return;

  try {
    await signInWithEmailAndPassword(auth, email, password);
  } catch (error) {
    if (error && error.code === 'auth/user-not-found') {
      await createUserWithEmailAndPassword(auth, email, password);
    } else {
      alert(error.message || 'Authentication error');
    }
  }
});

// Google auth
const googleProvider = new GoogleAuthProvider();
googleButtonElement.addEventListener('click', async () => {
  try {
    await signInWithPopup(auth, googleProvider);
  } catch (error) {
    alert(error.message || 'Google sign-in failed');
  }
});

// Sign out
signOutButtonElement.addEventListener('click', () => firebaseSignOut(auth));

// Items CRUD
function collectionForUser(userId) {
  return collection(db, 'users', userId, 'items');
}

function detachItemsListener() {
  if (typeof unsubscribeItemsListener === 'function') {
    unsubscribeItemsListener();
    unsubscribeItemsListener = null;
  }
}

function attachItemsListener(userId) {
  detachItemsListener();
  const itemsQuery = query(collectionForUser(userId), orderBy('createdAt', 'desc'));
  unsubscribeItemsListener = onSnapshot(itemsQuery, (snapshot) => {
    const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    renderItems(items);
  }, (error) => {
    console.error('Items listener error', error);
  });
}

function renderItems(items) {
  itemListElement.innerHTML = '';
  for (const item of items) {
    const listItemElement = document.createElement('li');
    listItemElement.dataset.id = item.id;

    const titleElement = document.createElement('div');
    titleElement.textContent = item.title || '(untitled)';

    const rightControlsElement = document.createElement('div');
    rightControlsElement.className = 'row';

    const metaElement = document.createElement('div');
    metaElement.className = 'meta';
    const createdDate = item.createdAt?.toDate ? item.createdAt.toDate() : null;
    metaElement.textContent = createdDate ? createdDate.toLocaleString() : '';

    const editButtonElement = document.createElement('button');
    editButtonElement.className = 'btn btn-text';
    editButtonElement.textContent = 'Edit';
    editButtonElement.addEventListener('click', () => editItem(item.id, item));

    const deleteButtonElement = document.createElement('button');
    deleteButtonElement.className = 'btn btn-danger';
    deleteButtonElement.textContent = 'Delete';
    deleteButtonElement.addEventListener('click', () => deleteItem(item.id));

    rightControlsElement.appendChild(metaElement);
    rightControlsElement.appendChild(editButtonElement);
    rightControlsElement.appendChild(deleteButtonElement);

    listItemElement.appendChild(titleElement);
    listItemElement.appendChild(rightControlsElement);

    const noteElement = document.createElement('div');
    noteElement.className = 'meta';
    if (item.note) noteElement.textContent = item.note;
    listItemElement.appendChild(noteElement);

    itemListElement.appendChild(listItemElement);
  }
}

itemFormElement.addEventListener('submit', async (event) => {
  event.preventDefault();
  const user = auth.currentUser;
  if (!user) return;

  const title = itemTitleInputElement.value.trim();
  const note = itemNoteInputElement.value.trim();
  if (!title) return;

  try {
    await addDoc(collectionForUser(user.uid), {
      title,
      note,
      createdAt: serverTimestamp(),
    });
    itemTitleInputElement.value = '';
    itemNoteInputElement.value = '';
  } catch (error) {
    alert(error.message || 'Failed to add item');
  }
});

async function deleteItem(itemId) {
  const user = auth.currentUser;
  if (!user) return;
  try {
    await deleteDoc(doc(db, 'users', user.uid, 'items', itemId));
  } catch (error) {
    alert(error.message || 'Delete failed');
  }
}

async function editItem(itemId, item) {
  const user = auth.currentUser;
  if (!user) return;
  const newTitle = prompt('Update title', item.title || '');
  if (newTitle === null) return;
  const newNote = prompt('Update note', item.note || '');
  if (newNote === null) return;
  try {
    await updateDoc(doc(db, 'users', user.uid, 'items', itemId), {
      title: newTitle.trim(),
      note: newNote.trim(),
    });
  } catch (error) {
    alert(error.message || 'Update failed');
  }
}

// Third-party API: Cat Fact
factButtonElement.addEventListener('click', async () => {
  factTextElement.textContent = '...';
  try {
    const response = await fetch('https://catfact.ninja/fact', { cache: 'no-store' });
    if (!response.ok) throw new Error('Network error');
    const data = await response.json();
    factTextElement.textContent = data.fact || 'No fact returned';
  } catch (error) {
    factTextElement.textContent = 'Failed to fetch fact';
  }
});

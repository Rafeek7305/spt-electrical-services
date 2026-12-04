/**
 * Project Data Service for S.P.T. Electrical Services.
 * Persists and retrieves projects from Firebase Firestore ("projects" collection).
 */
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  serverTimestamp
} from 'firebase/firestore';
import { db } from './firebaseConfig';

const PROJECTS_COLLECTION = 'projects';

/**
 * Retrieves all projects from Firebase Firestore (newest first).
 * @returns {Promise<Array<{ id: string, title: string, desc: string, image: string }>>}
 */
export const getProjects = async () => {
  try {
    const projectsRef = collection(db, PROJECTS_COLLECTION);
    const q = query(projectsRef, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        title: data.title || '',
        desc: data.desc || '',
        image: data.image || ''
      };
    });
  } catch (err) {
    if (err?.code === 'permission-denied') {
      throw new Error(
        'Firestore permission denied. Please allow public read access to the "projects" collection in Firebase Firestore Rules.',
        { cause: err }
      );
    }
    if (err?.code === 'not-found' || err?.code === 'failed-precondition') {
      throw new Error(
        'Firestore database is not initialized yet for this Firebase project.',
        { cause: err }
      );
    }
    throw new Error(`Failed to load projects from Firebase Firestore (${err?.code || 'unknown error'}).`, {
      cause: err
    });
  }
};

/**
 * Saves a new project to Firebase Firestore.
 * @param {{ title: string, desc: string, image: string }} projectInput
 * @returns {Promise<{ id: string, title: string, desc: string, image: string }>}
 */
export const addProject = async ({ title, desc, image }) => {
  const cleanTitle = String(title || '').trim();
  const cleanDesc = String(desc || '').trim();
  const cleanImage = String(image || '').trim();

  if (!cleanImage) {
    throw new Error('Project image is required.');
  }
  if (!cleanTitle) {
    throw new Error('Project title is required.');
  }
  if (!cleanDesc) {
    throw new Error('Short description is required.');
  }

  try {
    const projectsRef = collection(db, PROJECTS_COLLECTION);
    const docRef = await addDoc(projectsRef, {
      title: cleanTitle,
      desc: cleanDesc,
      image: cleanImage,
      createdAt: serverTimestamp()
    });

    return {
      id: docRef.id,
      title: cleanTitle,
      desc: cleanDesc,
      image: cleanImage
    };
  } catch (err) {
    if (err?.code === 'permission-denied') {
      throw new Error('Permission denied while saving project. Check Firestore security rules.', {
        cause: err
      });
    }
    throw new Error('Failed to save project to Firebase Firestore.', { cause: err });
  }
};

/**
 * Updates an existing project document in Firebase Firestore.
 * @param {string} id
 * @param {{ title: string, desc: string, image: string }} projectInput
 * @returns {Promise<{ id: string, title: string, desc: string, image: string }>}
 */
export const updateProject = async (id, { title, desc, image }) => {
  const cleanTitle = String(title || '').trim();
  const cleanDesc = String(desc || '').trim();
  const cleanImage = String(image || '').trim();

  if (!id) {
    throw new Error('Project ID is required.');
  }
  if (!cleanImage) {
    throw new Error('Project image is required.');
  }
  if (!cleanTitle) {
    throw new Error('Project title is required.');
  }
  if (!cleanDesc) {
    throw new Error('Short description is required.');
  }

  try {
    const projectRef = doc(db, PROJECTS_COLLECTION, id);
    await updateDoc(projectRef, {
      title: cleanTitle,
      desc: cleanDesc,
      image: cleanImage,
      updatedAt: serverTimestamp()
    });

    return {
      id,
      title: cleanTitle,
      desc: cleanDesc,
      image: cleanImage
    };
  } catch (err) {
    if (err?.code === 'permission-denied') {
      throw new Error('Permission denied while updating project. Check Firestore security rules.', {
        cause: err
      });
    }
    throw new Error('Failed to update project in Firebase Firestore.', { cause: err });
  }
};

/**
 * Deletes a project document from Firebase Firestore.
 * @param {string} id
 * @returns {Promise<void>}
 */
export const deleteProject = async (id) => {
  if (!id) {
    throw new Error('Project ID is required.');
  }

  try {
    const projectRef = doc(db, PROJECTS_COLLECTION, id);
    await deleteDoc(projectRef);
  } catch (err) {
    if (err?.code === 'permission-denied') {
      throw new Error('Permission denied while deleting project. Check Firestore security rules.', {
        cause: err
      });
    }
    throw new Error('Failed to delete project from Firebase Firestore.', { cause: err });
  }
};

import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  increment,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';

function makeId(prefix: string) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export async function listOwned<T extends { id: string }>(
  colName: string,
  uid: string,
  maxItems = 50
): Promise<T[]> {
  try {
    const q = query(collection(db, colName), where('ownerId', '==', uid), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<T, 'id'>) })) as T[];
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, colName);
  }
}

export async function createOwned(
  colName: string,
  prefix: string,
  uid: string,
  payload: Record<string, unknown>,
  includeUpdatedAt = false
): Promise<string> {
  const id = makeId(prefix);
  const path = `${colName}/${id}`;
  try {
    const data: Record<string, unknown> = {
      ...payload,
      ownerId: uid,
      createdAt: serverTimestamp(),
      ...(includeUpdatedAt ? { updatedAt: serverTimestamp() } : {}),
    };
    await setDoc(doc(db, colName, id), data);
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateOwned(
  colName: string,
  id: string,
  payload: Record<string, unknown>,
  includeUpdatedAt = false
) {
  const path = `${colName}/${id}`;
  try {
    await updateDoc(doc(db, colName, id), {
      ...payload,
      ...(includeUpdatedAt ? { updatedAt: serverTimestamp() } : {}),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteOwned(colName: string, id: string) {
  const path = `${colName}/${id}`;
  try {
    await deleteDoc(doc(db, colName, id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// Community Helpers
export async function listCommunityPosts<T extends { id: string }>(includeHidden = false): Promise<T[]> {
  try {
    const q = includeHidden
      ? query(collection(db, 'communityPosts'), limit(50))
      : query(collection(db, 'communityPosts'), where('hiddenByAdmin', '==', false), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<T, 'id'>) })) as T[];
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'communityPosts');
  }
}

export async function createCommunityPost(payload: {
  authorId: string;
  authorName: string;
  district?: string;
  cropTag: string;
  title: string;
  content: string;
}) {
  const id = makeId('post');
  try {
    const data: Record<string, unknown> = {
      authorId: payload.authorId,
      authorName: payload.authorName.trim().slice(0, 80) || 'Farmer',
      cropTag: payload.cropTag.trim().slice(0, 50) || 'General',
      title: payload.title.trim().slice(0, 160),
      content: payload.content.trim().slice(0, 2000),
      likesCount: 0,
      reportsCount: 0,
      hiddenByAdmin: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (payload.district?.trim()) {
      data.district = payload.district.trim().slice(0, 80);
    }
    await setDoc(doc(db, 'communityPosts', id), data);
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `communityPosts/${id}`);
  }
}

export async function incrementPostField(postId: string, field: 'likesCount' | 'reportsCount') {
  try {
    await updateDoc(doc(db, 'communityPosts', postId), {
      [field]: increment(1),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `communityPosts/${postId}`);
  }
}

export async function moderatePostHidden(postId: string, hidden: boolean) {
  try {
    await updateDoc(doc(db, 'communityPosts', postId), {
      hiddenByAdmin: hidden,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `communityPosts/${postId}`);
  }
}

export async function listComments<T extends { id: string }>(postId: string): Promise<T[]> {
  try {
    const q = query(
      collection(db, 'communityPosts', postId, 'comments'),
      where('postId', '==', postId),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<T, 'id'>) })) as T[];
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, `communityPosts/${postId}/comments`);
  }
}

export async function addComment(
  postId: string,
  payload: { authorId: string; authorName: string; content: string }
) {
  const id = makeId('cmt');
  try {
    await setDoc(doc(db, 'communityPosts', postId, 'comments', id), {
      postId,
      authorId: payload.authorId,
      authorName: payload.authorName.trim().slice(0, 80) || 'Farmer',
      content: payload.content.trim().slice(0, 800),
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `communityPosts/${postId}/comments/${id}`);
  }
}

export async function listAllForAdmin<T extends { id: string }>(colName: string, maxItems = 50): Promise<T[]> {
  try {
    const q = query(collection(db, colName), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<T, 'id'>) })) as T[];
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, colName);
  }
}

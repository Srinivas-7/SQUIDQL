declare module 'firebase/firestore' {
  export function getFirestore(app?: any): any;
  export function initializeFirestore(app: any, settings: any): any;
  export function persistentLocalCache(settings?: any): any;
  export function persistentMultipleTabManager(): any;
  export function doc(db: any, path: string, ...pathSegments: string[]): any;
  export function setDoc(reference: any, data: any, options?: any): Promise<void>;
  export function getDoc(reference: any): Promise<any>;
  export interface Firestore { [key: string]: any; }
}

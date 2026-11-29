
import {
    GoogleAuthProvider,
    GithubAuthProvider,
    signInWithPopup,
    signInWithPhoneNumber,
    RecaptchaVerifier,
    setPersistence,
    browserLocalPersistence
} from "firebase/auth";


import { auth } from "./firebase";

// Google Sign-In
export const signInWithGoogle = async () => {

    await setPersistence(auth, browserLocalPersistence);

    const provider = new GoogleAuthProvider();

    const result = await signInWithPopup(auth, provider);

    return result.user;
};


// GitHub Sign-In
export const signInWithGithub = async () => {

    await setPersistence(auth, browserLocalPersistence);

    const provider = new GithubAuthProvider();

    const result = await signInWithPopup(auth, provider);

    return result.user;
};



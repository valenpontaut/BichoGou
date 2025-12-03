import { auth, signInWithCredential, GoogleSignin, GoogleAuthProvider} from '../lib/firebase';

GoogleSignin.configure({
  webClientId: '935558687753-7icmhck56gp1okpp6u6raobc6o29tgrp.apps.googleusercontent.com', 
});

export async function signInWithGoogle() {
  try {
    await GoogleSignin.hasPlayServices();
    await GoogleSignin.signIn();

    const tokens = await GoogleSignin.getTokens();
    const idToken = tokens.idToken;
    if (!idToken) throw new Error('No idToken');

    const credential = GoogleAuthProvider.credential(idToken);
    await signInWithCredential(auth, credential);

} catch (error) {
    throw error;
  }
}

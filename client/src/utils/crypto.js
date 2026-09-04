import CryptoJS from "crypto-js";

// Generate SHA256 encryption key from username and secret
export const generateKey = (username) => {
    return CryptoJS.SHA256(username + process.env.REACT_APP_ENCRYPTION_KEY_SECRET).toString();
};

// Encrypt plaintext using AES encryption and secret key
export const encryptField = (plaintext, key) => {
    return CryptoJS.AES.encrypt(plaintext,key).toString();
};

// Decrypt AES ciphertext using secret key
export const decryptField = (cipherText,key) => {
    try{
        const bytes = CryptoJS.AES.decrypt(cipherText , key);
        const text = bytes.toString(CryptoJS.enc.Utf8);
        return text;
    } catch(err){
        console.error("Decryption failed :", err.message);
        return "";
    }
};
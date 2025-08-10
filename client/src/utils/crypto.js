import CryptoJS from "crypto-js";
export const generateKey = (username) => {
    return CryptoJS.SHA256(username + process.env.REACT_APP_ENCRYPTION_KEY_SECRET).toString();
};

export const encryptField = (plaintext, key) => {
    return CryptoJS.AES.encrypt(plaintext,key).toString();
};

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
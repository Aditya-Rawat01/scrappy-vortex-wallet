"use client";
import { ethers } from "ethers";
import { MouseEvent, useEffect, useState } from "react";
import { encryptMnemonic, decryptMnemonic } from '@/lib/crypto';
import { getEncryptedWallet, saveEncryptedWallet } from "@/lib/db";
import { insideWalletAtom, mnemonicAtom } from "@/app/atoms/mnemonicAtom";
import { useAtom } from "jotai";
export default function Login() {
  const [mnemonic, setMnemonic] = useAtom(mnemonicAtom);
  const [password, setPassword] = useState("")
  const [mnemonicEntered, setMnemonicEntered] = useState(false)
  const [allowPasswordLogin, setAllowPasswordLogin] = useState(false)
  const [insideWallet, setIsInsideWallet] = useAtom(insideWalletAtom)
  /*
  things to do:
  the generate wallet will get converted to add wallet because i am setting the setMnemonic when entered the password.

  so when the password is entered and it is correct then use the conditiional rendering.

  give the copy secret phrase button to copy it for recovery processes.
  */
 useEffect(()=>{
    async function DBExist() {
        const encryptedString = await getEncryptedWallet()
        if (encryptedString) {
            setAllowPasswordLogin(true) // user is not signing for first time.
        }
    }
    DBExist()
 },[])
  async function walletHandle(e:MouseEvent<HTMLButtonElement>) {
    e.preventDefault()
    if (mnemonic) {
        await importWallet()
    } else {
        await createWallet()
    }
  }
  async function createWallet() {
    const wallet = ethers.Wallet.createRandom()
    if (wallet.mnemonic) {
        setMnemonic(wallet.mnemonic.phrase)
        setMnemonicEntered(true)
    } else {
        alert('this should not have been possible....')
    }
  }
  async function importWallet() {
    setMnemonicEntered(true)
  }
  async function loadWalletFromPassword(e:MouseEvent<HTMLButtonElement>) {
    e.preventDefault()
    const encryptedString = await getEncryptedWallet()
    if (!encryptedString) {
        alert('this shouldnt been happened') // unlikely as this function will only be callable when the wallet is already present ie allowpass state is true
        return
    }
    try {
        const mnemonic = decryptMnemonic({ciphertext:encryptedString, password})
        setMnemonic(mnemonic)
        setIsInsideWallet(true)
    } catch (error) {
        alert('the password entered was wrong.') 
        // apparently when wrong password is entered then the byte create an empty string instead of original mnemonic.
    }
    
  }
  async function startWallet(e:MouseEvent<HTMLButtonElement>) {
    e.preventDefault()
    const encryptWalletString = encryptMnemonic({mnemonic, password})
    await saveEncryptedWallet(encryptWalletString)
    setIsInsideWallet(true)
    // encrypt the mnemonic and store it to the localstorage
  }
  return (
    <div className="w-screen h-screen bg-blue-300 flex flex-col gap-5 items-center justify-center">
        <p className="text-3xl text-black">Vortex Wallet</p>
      {!mnemonicEntered?
      <> 
      <form className="flex gap-2 text-black">
        <input
        className="w-96 border border-black rounded-xl p-2" 
        onChange={(e)=>setMnemonic(e.target.value)}
        type="text" 
        placeholder="Enter the mnemonic (or leave blank to generate)" />
        <button className="w-40 bg-black text-white p-2 rounded-xl cursor-pointer" onClick={walletHandle}>{mnemonic ? "Add" : "Generate"} wallet</button>
      </form>
      <p>OR</p>
      <form className="flex gap-2 text-black">
        <input
        className="w-96 border border-black rounded-xl p-2" 
        onChange={(e)=>setPassword(e.target.value)}
        type="text" 
        placeholder="Enter the password" 
        disabled={!allowPasswordLogin}/>
        <button onClick={loadWalletFromPassword} className={`w-40 bg-black text-white p-2 rounded-xl ${allowPasswordLogin?"cursor-pointer":"cursor-not-allowed"}`} disabled={!allowPasswordLogin}>Login</button>
      </form>
      </>:
      <div className="text-black flex flex-col items-center gap-5">
        <p className="text-2xl">Secret phrase: {mnemonic}</p>
        <form className="flex gap-2 text-black">
        <input
        className="w-96 border border-black rounded-xl p-2" 
        onChange={(e)=>setPassword(e.target.value)}
        type="text" 
        placeholder="Set password" />
        <button className="w-40 bg-black text-white p-2 rounded-xl cursor-pointer" onClick={startWallet}>Login</button>
      </form>
      </div>
      
      }
    </div>
  );
}

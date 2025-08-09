"use client";

import { useEffect, useRef, useState } from "react";
import CurrentWallet from "./currentWallet";
import { ethers } from "ethers";
import { Settings } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { HDNodeWallet } from "ethers";
import { useAtomValue } from "jotai";
import { mnemonicAtom } from "@/app/atoms/mnemonicAtom";
type walletInfoType = {
  ethWallets?: number;
};
export type walletNetType =
  | "ethMainnet"
  | "sepoliaEth";
export default function AllWallets() {
  const [walletData, setWalletData] = useState<{
    publicAddress: string;
    net: walletNetType;
    walletName:string;
    walletPrivateKey:string;
  }>({ publicAddress: "", net: "ethMainnet", walletName:"Account 1", walletPrivateKey:"" });
  const [ethWalletsArr, setEthWalletsArr] = useState<HDNodeWallet[]>([]);
  const mnemonic = useAtomValue(mnemonicAtom);
    const [usdPrice, setUSDPrice] = useState(0)

  //   useEffect(() => {
  //   const fetchPrice = async () => {
  //     try {
  //       const response = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd');
  //       if (!response.ok) throw new Error("Price fetch failed");
  //       const data = await response.json();
  //       if (data.ethereum?.usd) {
  //         setUSDPrice(data.ethereum.usd);
  //       }
  //     } catch (error) {
  //       console.error("Could not fetch ETH price:", error);
  //     }
  //   };
    
  //   fetchPrice(); // Fetch immediately on mount
  //   const priceInterval = setInterval(fetchPrice, 300000); // 5 minutes

  //   return () => {
  //     clearInterval(priceInterval);
  //   };
  // }, []);

  useEffect(() => {
    if (!mnemonic || ethers.Mnemonic.isValidMnemonic(mnemonic) === false) {
      alert(
        "Invalid or missing mnemonic phrase. Reload the page to go to login page."
      );
      return;
    }
    const mnemonicObj = ethers.Mnemonic.fromPhrase(mnemonic);
    const seedEth = mnemonicObj.computeSeed();
    const node = ethers.HDNodeWallet.fromSeed(seedEth); // roundabout way of doing things, stored mnemonic to obj to seed because any other method
    // was creating the wallet with "m/44'/60'/0/0/0" (the first derivation path) and not the master node.

    // Generate multiple wallets from the HDNode instance
    const walletInfo = localStorage.getItem("wallets");
    let ethWallets = 0;
    console.log(walletInfo)
    if (!walletInfo) {
      ethWallets = 1;
    } else {
      const parsedInfo: walletInfoType = JSON.parse(walletInfo);
      if (
        typeof parsedInfo.ethWallets != "number" ||
        parsedInfo.ethWallets <= 0
      ) {
        ethWallets = 1;
      } else {
        ethWallets = parsedInfo.ethWallets;
      }
    }
    
    const tempEthWalletsArr = [];
    for (let i = 0; i < ethWallets; i++) {
      const path = "m/44'/60'/" + `${i}'` + "/0/0";
      const wallet = node.derivePath(path);
      tempEthWalletsArr.push(wallet);
    }
    setEthWalletsArr(tempEthWalletsArr);
    setWalletData({
      publicAddress: tempEthWalletsArr[0].address,
      net: "ethMainnet",
      walletName:"Account 1",
      walletPrivateKey:tempEthWalletsArr[0].privateKey
    });
  }, []);
  // Use the mnemonic to create an HDNode instance
  function switchWallet({
    address,
    net,
    name,
    privateKey
  }: {
    address: string;
    net: walletNetType;
    name:string;
    privateKey:string;
  }) {
    setWalletData({ publicAddress: address, net, walletName:name, walletPrivateKey:privateKey });
  }
  function createNewAccount() {
    const walletInfo = localStorage.getItem("wallets")
     let ethWallets = 0;
    if (!walletInfo) {
      ethWallets = 1;
    } else {
      const parsedInfo: walletInfoType = JSON.parse(walletInfo);
      if (
        typeof parsedInfo.ethWallets != "number" ||
        parsedInfo.ethWallets <= 0
      ) {
        ethWallets = 1;
      } else {
        ethWallets = parsedInfo.ethWallets;
      }
    }
    ethWallets++;
    const mnemonicObj = ethers.Mnemonic.fromPhrase(mnemonic);
    const seedEth = mnemonicObj.computeSeed();
    const node = ethers.HDNodeWallet.fromSeed(seedEth);
    const path = "m/44'/60'/" + `${ethWallets}'` + "/0/0";
      const wallet = node.derivePath(path);
      setEthWalletsArr((prev)=>[...prev, wallet])
      setWalletData((prev)=>({publicAddress: wallet.address, net: prev.net, walletPrivateKey:wallet.privateKey, walletName:`Account ${ethWalletsArr.length+1}`}))
      const stringifyData = JSON.stringify({ethWallets:ethWallets})
      localStorage.setItem("wallets",stringifyData)
  }
  if (!walletData.publicAddress) {
    return (
      <div className="w-screen h-screen flex items-center justify-center">
        Loading Your Wallets...
      </div>
    );
  }
  
  return (
    <div className="w-screen h-screen flex items-center justify-center">
      <div className="w-full h-full flex flex-col items-center justify-center bg-white text-black">
        <div className="w-1/2 flex flex-col h-96 p-5 bg-green-400 rounded-2xl">
        
          <Dialog>
            <DialogTrigger className="text-2xl">{walletData.walletName}</DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Accounts</DialogTitle>
                <DialogDescription></DialogDescription>
                <div className="flex flex-col gap-3">
                  {ethWalletsArr.map((wallet, index) => {
                    return (
                      <div
                        onClick={() =>
                          switchWallet({
                            address: wallet.address,
                            net: "ethMainnet",
                            privateKey: wallet.privateKey,
                            name:`Account ${index+1}`
                          })
                        }
                        key={index}
                        className={`flex flex-col bg-black ${
                          walletData.publicAddress === wallet.address &&
                          "bg-white text-black"
                        }`}
                      >
                        <p>Eth Wallet {index + 1}</p>
                        <p>{wallet.address}</p>
                        <p>eth</p>
                      </div>
                    );
                  })}
                </div>
                <button onClick={createNewAccount} className="w-full p-2 rounded-2xl bg-white text-black">
                 Create New Account
                </button>
              </DialogHeader>
            </DialogContent>
          </Dialog>
          <div className="flex p-3 w-full h-20 rounded-3xl bg-black text-white">
          <div onClick={()=>switchWallet({address:walletData.publicAddress, net:'ethMainnet', privateKey:walletData.walletPrivateKey, name:walletData.walletName})} className={`w-1/2 h-full cursor-pointer rounded-3xl flex items-center justify-center ${walletData.net==="ethMainnet" && "bg-white text-black"}`}>Mainnet</div>
          <div onClick={()=>switchWallet({address:walletData.publicAddress, net:'sepoliaEth', privateKey:walletData.walletPrivateKey, name:walletData.walletName})} className={`w-1/2 h-full cursor-pointer rounded-3xl flex items-center justify-center ${walletData.net==="sepoliaEth" && "bg-white text-black"}`}>Sepolia Devnet</div>
        </div>
          <CurrentWallet
            publicAddress={walletData.publicAddress}
            net={walletData.net}
            privateKey={walletData.walletPrivateKey}
            usd={4207.07} // because coinGecko api rate limits by ip (atmax 4 req per minute) // uncomment the useEffect part and get the live fiat changes
          />
        </div>
      </div>
    </div>
  );
}
// ignore the comments...
// change the nets
// change the accounts
// create new account
// change the password

// pass the public address of the selected address to the currentWallet so that it can work as intended.

// give the dropdown or something to see all the sol and eth accounts created and clicking on them will change the selected wallet or something like that

// mnemonic ke lie global state bnani hai aur hardcoded public address inside the current wallet have to be removed

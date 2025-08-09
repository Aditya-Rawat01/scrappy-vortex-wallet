"use client";

import { ethers } from "ethers";
import { FormEvent, MouseEvent, useEffect, useMemo, useRef, useState } from "react";
import { walletNetType } from "./allWallets";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import { DialogDescription, DialogHeader } from "./ui/dialog";
import { toast } from "sonner";

// set up a websocket connection. (some error i am facing , so switching back to long polling.)
// fetch the existing wallets with the 2 condition being: any balance or any transaction history.
// by default they will be connected to the mainnet.
// by default give them one eth wallet premade.

export default function CurrentWallet({
  publicAddress,
  net,
  usd,
  privateKey,
}: {
  publicAddress: string;
  net: walletNetType;
  usd: number;
  privateKey: string;
}) {
  const availableProviders = {
    ethMainnet: "Get one from the infuria/alchemy website",
    sepoliaEth: "Get one from the infuria/alchemy website",
  };
  console.log("changing providers....", availableProviders[net]);
  const provider = useMemo(() => {
    console.log("Creating new provider for network:", net);
    return new ethers.JsonRpcProvider(availableProviders[net]);
}, [net]);
  /* things to do here:
    connect the login with the wallet
    we also have to start the fetching process for the wallets
        check how can we get the public address of the selected address.
        how can we switch over the these public address.
    */
  const [selectedWalletBalance, setSelectedWalletBalance] = useState("0.0");
  const [maxAvailableAssets, setmaxAvailableAssets] = useState("0.0");
  const [receiverAddress, setReceiverAddress] = useState("");
  const [amt, setAmt] = useState("");
  const [sendingTransaction, setSendingTransaction] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  
  useEffect(() => {
    async function checkBalance() {
      if (!publicAddress || !ethers.isAddress(publicAddress)) {
        toast.error("not a valid address");
        return;
      }
      console.log("hello world");
      const balance = await provider.getBalance(publicAddress);
      const numberBalance = ethers.formatEther(balance);
      console.log({ numberBalance });
      setSelectedWalletBalance(numberBalance);
    }
    checkBalance(); // to fetch the initial balance
    provider.on("block", checkBalance); // to fetch the balance when one block is mined.
    return () => {
      provider.off("block");
    };
  }, [publicAddress, net]);
  useEffect(()=>{
    if (!dialogOpen) {
      setAmt("")
      setReceiverAddress("")
    }
  },[dialogOpen])
  async function sendMoney(e: MouseEvent<HTMLButtonElement>) {
    e.preventDefault();

    if (
      !receiverAddress ||
      !amt ||
      parseFloat(amt) <= 0 ||
      !ethers.isAddress(receiverAddress)
    ) {
      toast.error("Invalid Transaction");
      return;
    }
    toast.info("Sending transaction");
    setSendingTransaction(true);
    setDialogOpen(false);
    try {
      const wallet = new ethers.Wallet(privateKey, provider);
      const valueInWei = ethers.parseEther(amt);
    const feeData = await provider.getFeeData();

    if (!feeData.maxFeePerGas || !feeData.maxPriorityFeePerGas) {
      throw new Error("Could not fetch fee data to calculate max send.");
    }
    
      const transactionResponse = await wallet.sendTransaction({
        to: receiverAddress,
        value: valueInWei,
        maxFeePerGas:feeData.maxFeePerGas,
        maxPriorityFeePerGas:feeData.maxPriorityFeePerGas,
        gasLimit:BigInt(21000)
      });

      const receipt = await transactionResponse.wait();
      toast.success('Transaction completed')
    } catch (error) {
      toast.error("the transaction didnt go through....");
      console.log(error)
    } finally {
      setReceiverAddress("");
      setAmt("");
      setSendingTransaction(false);
    }
  }
  async function sendMaxAssets() {
    try {
    const gasLimit = BigInt(21000);
    const balance = await provider.getBalance(publicAddress);
    const feeData = await provider.getFeeData();

    if (!feeData.maxFeePerGas || !feeData.maxPriorityFeePerGas) {
      throw new Error("Could not fetch fee data to calculate max send.");
    }
    const maxBumpedGasFee = feeData.maxFeePerGas * gasLimit;

    if (balance < maxBumpedGasFee) {
      setAmt("0.0");
      return;
    }

    const actuallySendableAmount = balance - maxBumpedGasFee;
    
    // Set the input field with the correctly calculated amount
    setAmt(ethers.formatEther(actuallySendableAmount));

  } catch (error) {
    console.error("Failed to calculate max send amount:", error);
    toast.error("Could not calculate the max send amount.");
  }
  }
  return (
    <div>
      <p>
        {Number(selectedWalletBalance).toFixed(2)}{" "}
        {net == "ethMainnet" ? "eth" : net}
      </p>
      <p>$ {(usd * parseFloat(selectedWalletBalance)).toFixed(2)}</p>
      <p>{publicAddress}</p>
      <div className="w-full flex h-20 items-center justify-center p-3">
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger
            className="w-1/2 h-full rounded-2xl bg-black text-white"
          >
            Send Money
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Send Native Crypto</DialogTitle>
              <DialogDescription></DialogDescription>
              <div className="h-56">
                <form className="h-full flex flex-col justify-around">
                  <input
                    className="p-3"
                    value={amt}
                    onChange={(e) => setAmt(e.target.value)}
                    type="number"
                    placeholder="enter the amount"
                  />
                  <input
                    className="p-3"
                    value={receiverAddress}
                    onChange={(e) => setReceiverAddress(e.target.value)}
                    type="text"
                    placeholder="enter the receiver wallet public address"
                  />
                  <span onClick={sendMaxAssets} className="text-sm w-fit rounded-lg cursor-pointer p-2 border-2 border-white">Send Max</span>
                  <DialogClose
                    className="w-full h-12 bg-white text-black rounded-lg cursor-pointer"
                    onClick={sendMoney}
                  >
                    Send money
                  </DialogClose>
                </form>
              </div>
            </DialogHeader>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

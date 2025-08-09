'use client'
import Login from "@/components/login";
import CurrentWallet from "@/components/currentWallet";
import AllWallets from "@/components/allWallets";
import { useAtomValue } from "jotai";
import { insideWalletAtom } from "./atoms/mnemonicAtom";

export default function page() {
  const IsInsideWallet = useAtomValue(insideWalletAtom)
  return (
    <div>
      {!IsInsideWallet
      ?<Login/>
      :<AllWallets/>}
    </div>
  )
}
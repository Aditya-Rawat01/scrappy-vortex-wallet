import { ethers, formatEther, parseEther } from "ethers";

const action = process.argv[2];

const data = process.argv[3];

const provider = new ethers.JsonRpcProvider(
  "https://eth-sepolia.g.alchemy.com/v2/lxu1OyeQ1NMJjS0Ql4qPN"
);
const privateKey =
  "0x01c018335cddba72063cbe9bc8a1105eccf9ab69ddedec1896512db6e52ecf8b";

const firstTransaction = {
  to: "0x244BAE280f2353D001667DCD780A5fBE9fb85A08",
  value: parseEther("0.049968479327201"),
};
async function createWallet() {
  const wallet = ethers.Wallet.createRandom(); // le bn gya wallet
  console.log({ privateKey: wallet.privateKey });
  console.log({ publicKey: wallet.publicKey });
  console.log({ mnemonic: wallet.mnemonic });
  console.log({ hdWalletAddress: wallet.address });
}
async function transaction() {
  const gasLimit = 21000n;
  const gasPrice = (await provider.getFeeData()).gasPrice// in wei
  const totalGasFee = gasPrice * gasLimit
  const balance = await provider.getBalance('0x0342e526A592FcF19DBdFC89A53c4926f2732a45');
  const availableAssets = balance - totalGasFee
  const wallet = new ethers.Wallet(privateKey, provider);
  const transactionResponse = await wallet.sendTransaction({
    to: "0x244BAE280f2353D001667DCD780A5fBE9fb85A08",
    value: availableAssets,
    gasLimit,
    gasPrice
  });
  const receipt = await transactionResponse.wait();
  console.log({
    blockNumber: receipt.blockNumber,
    blobGasPrice: receipt.blobGasPrice,
    fee: receipt.fee,
  });
}
async function loadFromPrivateKey(key) {
  const wallet = new ethers.Wallet(key, provider);
  console.log({ hdWalletAddress: wallet.address });
  const balance = await provider.getBalance(wallet.address); // returns in bigInt
  console.log(`SepoliaETH Balance: ${formatEther(balance)} ETH`);
}
async function loadFromPhrase(phrase) {
  const wallet = ethers.Wallet.fromPhrase(phrase);
  console.log({ hdWalletAddress: wallet.address });
}

if (action === "load") {
  if (data.split(" ").length > 1) {
    await loadFromPhrase(data);
  } else {
    await loadFromPrivateKey(data);
  }
} else if (action === "create") {
  await createWallet();
} else if (action === "transact") {
  await transaction();
} else {
  console.log("Select a valid option like create or load");
}

import { useEffect, useState } from "react";

interface EthereumProvider {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
  on?: (event: string, handler: (...args: unknown[]) => void) => void;
  removeListener?: (event: string, handler: (...args: unknown[]) => void) => void;
}

declare global {
  interface Window {
    ethereum?: EthereumProvider;
  }
}

export function useWallet() {
  const [address, setAddress] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("wallet_addr");
    if (stored) setAddress(stored);
  }, []);

  async function connect(): Promise<string | null> {
    if (typeof window === "undefined" || !window.ethereum) {
      throw new Error("MetaMask not detected. Install the MetaMask browser extension.");
    }
    setConnecting(true);
    try {
      const accounts = (await window.ethereum.request({ method: "eth_requestAccounts" })) as string[];
      const addr = accounts[0] ?? null;
      if (addr) {
        setAddress(addr);
        localStorage.setItem("wallet_addr", addr);
      }
      return addr;
    } finally {
      setConnecting(false);
    }
  }

  function disconnect() {
    setAddress(null);
    localStorage.removeItem("wallet_addr");
  }

  async function signMessage(message: string): Promise<string | null> {
    if (!window.ethereum || !address) return null;
    try {
      const sig = (await window.ethereum.request({
        method: "personal_sign",
        params: [message, address],
      })) as string;
      return sig;
    } catch {
      return null;
    }
  }

  return { address, connecting, connect, disconnect, signMessage };
}

export function shortAddr(addr: string | null) {
  if (!addr) return "";
  return addr.slice(0, 6) + "…" + addr.slice(-4);
}

import {
  CreditCard,
  DollarSign,
  LogOut,
  PiggyBank,
  Send,
} from "lucide-react";

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import coreBankingApi from "../api/coreBankingApi";

type Account = {
  id: number;
  customerId: number;
  customerName: string;
  accountNumber: string;
  balance: number;
  status: string;
  createdAt: string;
};

type Transaction = {
  id: number;
  accountId: number;
  type: string;
  amount: number;
  description: string;
  createdAt: string;
};

function Dashboard() {
  const navigate = useNavigate();

  const [account, setAccount] = useState<Account | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const [showTransferModal, setShowTransferModal] = useState(false);
  const [toAccountId, setToAccountId] = useState("");
  const [transferAmount, setTransferAmount] = useState("");
  const [transferDescription, setTransferDescription] = useState("");
  const [transferError, setTransferError] = useState("");
  const [transferSuccess, setTransferSuccess] = useState("");

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    try {
      const accountResponse = await coreBankingApi.get("/accounts/5");
      setAccount(accountResponse.data);

      const transactionResponse = await coreBankingApi.get(
        "/accounts/5/transactions"
      );
      setTransactions(transactionResponse.data);
    } catch (error) {
      console.error(error);
    }
  }

  async function handleTransfer(e: React.FormEvent) {
    e.preventDefault();

    setTransferError("");
    setTransferSuccess("");

    try {
      await coreBankingApi.post("/accounts/transfer", {
        fromAccountId: 5,
        toAccountId: Number(toAccountId),
        amount: Number(transferAmount),
        description: transferDescription || "Transfer from dashboard",
      });

      setTransferSuccess("Transfer completed successfully.");
      setToAccountId("");
      setTransferAmount("");
      setTransferDescription("");

      await loadDashboard();

      setTimeout(() => {
        setShowTransferModal(false);
        setTransferSuccess("");
      }, 1200);
    } catch (error) {
      console.error(error);
      setTransferError("Transfer failed. Check account ID and balance.");
    }
  }

  function handleLogout() {
    localStorage.removeItem("token");
    navigate("/");
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <aside className="fixed left-0 top-0 h-full w-64 bg-slate-900 p-6">
        <h1 className="text-2xl font-bold text-blue-400">BankingApp</h1>

        <nav className="mt-10 space-y-4 text-slate-300">
          <p className="rounded-lg bg-blue-600 px-4 py-3 text-white">
            Dashboard
          </p>
          <p className="px-4 py-3">Accounts</p>
          <p className="px-4 py-3">Transactions</p>
          <p className="px-4 py-3">Profile</p>
        </nav>
      </aside>

      <main className="ml-64 p-8">
        <header className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold">Financial Dashboard</h2>
            <p className="mt-1 text-slate-400">
              Welcome back, {account?.customerName}
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setShowTransferModal(true)}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 hover:bg-blue-700"
            >
              <Send size={18} />
              New Transfer
            </button>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 hover:bg-red-700"
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>
        </header>

        <section className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-2xl bg-slate-900 p-6 shadow-lg">
            <DollarSign className="text-blue-400" />
            <p className="mt-4 text-slate-400">Current Balance</p>
            <h3 className="mt-2 text-2xl font-bold">
              $
              {account?.balance?.toLocaleString("en-US", {
                minimumFractionDigits: 2,
              })}
            </h3>
          </div>

          <div className="rounded-2xl bg-slate-900 p-6 shadow-lg">
            <CreditCard className="text-green-400" />
            <p className="mt-4 text-slate-400">Account Number</p>
            <h3 className="mt-2 text-xl font-bold">{account?.accountNumber}</h3>
          </div>

          <div className="rounded-2xl bg-slate-900 p-6 shadow-lg">
            <PiggyBank className="text-yellow-400" />
            <p className="mt-4 text-slate-400">Status</p>
            <h3 className="mt-2 text-2xl font-bold">{account?.status}</h3>
          </div>
        </section>

        <section className="mt-8 rounded-2xl bg-slate-900 p-6">
          <h3 className="text-2xl font-bold">Recent Transactions</h3>

          <div className="mt-6 overflow-hidden rounded-xl">
            <table className="w-full">
              <thead className="bg-slate-800">
                <tr>
                  <th className="px-4 py-3 text-left">Type</th>
                  <th className="px-4 py-3 text-left">Amount</th>
                  <th className="px-4 py-3 text-left">Description</th>
                  <th className="px-4 py-3 text-left">Date</th>
                </tr>
              </thead>

              <tbody>
                {transactions.map((transaction) => (
                  <tr
                    key={transaction.id}
                    className="border-b border-slate-800"
                  >
                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-sm font-semibold ${
                          transaction.type === "Deposit" ||
                          transaction.type === "Transfer In"
                            ? "bg-green-500/20 text-green-400"
                            : "bg-red-500/20 text-red-400"
                        }`}
                      >
                        {transaction.type}
                      </span>
                    </td>

                    <td className="px-4 py-4 font-bold">
                      $
                      {transaction.amount.toLocaleString("en-US", {
                        minimumFractionDigits: 2,
                      })}
                    </td>

                    <td className="px-4 py-4 text-slate-400">
                      {transaction.description || "-"}
                    </td>

                    <td className="px-4 py-4 text-slate-400">
                      {new Date(transaction.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {showTransferModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
          <form
            onSubmit={handleTransfer}
            className="w-full max-w-md rounded-2xl bg-slate-900 p-6 shadow-xl"
          >
            <h3 className="text-2xl font-bold">New Transfer</h3>

            <div className="mt-6 space-y-4">
              <input
                type="number"
                placeholder="Destination Account ID"
                value={toAccountId}
                onChange={(e) => setToAccountId(e.target.value)}
                className="w-full rounded-lg bg-slate-800 px-4 py-3 text-white outline-none"
                required
              />

              <input
                type="number"
                placeholder="Amount"
                value={transferAmount}
                onChange={(e) => setTransferAmount(e.target.value)}
                className="w-full rounded-lg bg-slate-800 px-4 py-3 text-white outline-none"
                required
              />

              <input
                type="text"
                placeholder="Description"
                value={transferDescription}
                onChange={(e) => setTransferDescription(e.target.value)}
                className="w-full rounded-lg bg-slate-800 px-4 py-3 text-white outline-none"
              />
            </div>

            {transferError && (
              <p className="mt-4 text-sm text-red-400">{transferError}</p>
            )}

            {transferSuccess && (
              <p className="mt-4 text-sm text-green-400">
                {transferSuccess}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowTransferModal(false)}
                className="rounded-lg bg-slate-700 px-4 py-2 hover:bg-slate-600"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="rounded-lg bg-blue-600 px-4 py-2 hover:bg-blue-700"
              >
                Confirm Transfer
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
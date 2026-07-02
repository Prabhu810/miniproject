/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { CreditCard, Receipt, ShieldCheck, Landmark, Check, AlertCircle, RefreshCw } from "lucide-react";
import { FeeRecord } from "../types";

interface FeesViewProps {
  profile?: {
    rollNo?: string;
    name?: string;
  };
}

export default function FeesView({ profile }: FeesViewProps) {
  const [fees, setFees] = useState<FeeRecord[]>([
    { id: "fee-t1", item: "Tuition Fees MCA - Sem II", amount: 65000, paid: 65000, dueDate: "2026-05-15", status: "Paid" },
    { id: "fee-h1", item: "Hostel Lodging & Mess Fee", amount: 28000, paid: 15000, dueDate: "2026-06-15", status: "Partial" },
    { id: "fee-e1", item: "University Examination Fees", amount: 3500, paid: 0, dueDate: "2026-06-25", status: "Pending" },
    { id: "fee-b1", item: "Campus Bus Transport Charges", amount: 8500, paid: 8500, dueDate: "2026-04-30", status: "Paid" },
  ]);

  const [activeCheckout, setActiveCheckout] = useState<FeeRecord | null>(null);
  const [checkoutCard, setCheckoutCard] = useState("");
  const [checkoutMonth, setCheckoutMonth] = useState("");
  const [checkoutCvv, setCheckoutCvv] = useState("");
  const [receiptRecord, setReceiptRecord] = useState<FeeRecord | null>(null);
  const [paySuccessMessage, setPaySuccessMessage] = useState(false);

  // Totals calculations
  const totalIncurred = fees.reduce((sum, f) => sum + f.amount, 0);
  const totalPaid = fees.reduce((sum, f) => sum + f.paid, 0);
  const totalOutstanding = totalIncurred - totalPaid;

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCheckout) return;

    // Simulate safe transaction processing
    const updated = fees.map((f) => {
      if (f.id === activeCheckout.id) {
        return {
          ...f,
          paid: f.amount, // Paid fully
          status: "Paid" as const,
        };
      }
      return f;
    });

    setFees(updated);
    setPaySuccessMessage(true);

    const paidRecord = updated.find((f) => f.id === activeCheckout.id) || null;
    setReceiptRecord(paidRecord);
    setActiveCheckout(null);

    // Reset checkout form fields
    setCheckoutCard("");
    setCheckoutMonth("");
    setCheckoutCvv("");

    setTimeout(() => {
      setPaySuccessMessage(false);
    }, 4000);
  };

  return (
    <div id="fees-view-root" className="space-y-6">
      {/* Dynamic outstanding ledger banners */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Total Incurred */}
        <div className="bg-white p-4 rounded-lg border border-gray-150 shadow-xs flex items-center gap-3.5">
          <div className="p-3 bg-blue-50 text-blue-700 rounded-lg">
            <Landmark className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">Total Incurred Fees</span>
            <span className="text-lg font-black text-gray-800">₹{totalIncurred.toLocaleString("en-IN")}</span>
          </div>
        </div>

        {/* Total Paid Record */}
        <div className="bg-white p-4 rounded-lg border border-gray-150 shadow-xs flex items-center gap-3.5">
          <div className="p-3 bg-emerald-50 text-emerald-700 rounded-lg">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">Total Fees Cleared</span>
            <span className="text-lg font-black text-emerald-700">₹{totalPaid.toLocaleString("en-IN")}</span>
          </div>
        </div>

        {/* Outstanding Balance */}
        <div className="bg-white p-4 rounded-lg border border-gray-150 shadow-xs flex items-center gap-3.5">
          <div className="p-3 bg-amber-50 text-amber-700 rounded-lg">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">Outstanding Balance</span>
            <span className="text-lg font-black text-amber-700">₹{totalOutstanding.toLocaleString("en-IN")}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* List of Fees Ledger Cards */}
        <div className="lg:col-span-2 space-y-3.5">
          <div className="bg-white p-4 rounded-lg border border-gray-150 shadow-xs">
            <h3 className="text-xs font-bold uppercase text-gray-700 tracking-wider">Semester Billing Records</h3>
            <p className="text-[11px] text-gray-400 font-semibold mt-0.5">Below are active tuition and subsidiary billing statements generated for {profile?.name || "the logged-in student"}.</p>
          </div>

          <div className="space-y-3">
            {fees.map((fee) => {
              const outstanding = fee.amount - fee.paid;
              return (
                <div
                  id={`fee-card-${fee.id}`}
                  key={fee.id}
                  className="bg-white p-4 rounded-lg border border-gray-150 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-gray-300 transition-colors"
                >
                  <div className="space-y-1.5 font-sans">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-gray-800 uppercase tracking-wide">{fee.item}</span>
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase ${
                        fee.status === "Paid"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-105"
                          : fee.status === "Partial"
                          ? "bg-amber-50 text-amber-700 border border-amber-105"
                          : "bg-rose-50 text-rose-700 border border-rose-105"
                      }`}>
                        {fee.status}
                      </span>
                    </div>
                    <div className="text-[11px] text-gray-400 font-semibold flex gap-4">
                      <span>Incurred: ₹{fee.amount.toLocaleString("en-IN")}</span>
                      <span className="text-emerald-700 font-bold">Cleared: ₹{fee.paid.toLocaleString("en-IN")}</span>
                      <span>Due: {fee.dueDate}</span>
                    </div>
                  </div>

                  <div className="flex gap-2 self-stretch md:self-auto justify-end">
                    {fee.status === "Paid" ? (
                      <button
                        id={`btn-receipt-download-${fee.id}`}
                        onClick={() => setReceiptRecord(fee)}
                        className="flex items-center gap-1.5 border border-gray-250 hover:bg-gray-100 text-gray-700 py-1.5 px-3 rounded text-xs font-bold cursor-pointer transition-colors"
                      >
                        <Receipt className="w-3.5 h-3.5" /> Receipt
                      </button>
                    ) : (
                      <button
                        id={`btn-payment-${fee.id}`}
                        onClick={() => {
                          setReceiptRecord(null);
                          setActiveCheckout(fee);
                        }}
                        className="flex items-center gap-1 bg-[#0066b2] hover:bg-[#005594] text-white py-1.5 px-3.5 rounded text-xs font-bold cursor-pointer transition-colors shadow-xs"
                      >
                        Pay Clearance (₹{outstanding.toLocaleString("en-IN")})
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Columns: Forms (Pay now / Receipt viewport) */}
        <div className="space-y-4">
          {/* Success toast badge */}
          {paySuccessMessage && (
            <div id="payment-success-banner" className="bg-emerald-50 border border-emerald-250 p-4 rounded text-xs font-semibold text-emerald-800 flex gap-2 items-center">
              <Check className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <p className="font-extrabold uppercase uppercase">Transaction Successful</p>
                <p className="text-[10px] mt-0.5 text-emerald-600">The balance has been synchronized and cleared.</p>
              </div>
            </div>
          )}

          {/* Checkout Widget */}
          {activeCheckout && (
            <div id="fees-checkout-portal" className="bg-white p-4 rounded-lg border border-blue-150 shadow-sm space-y-3.5">
              <div className="border-b border-gray-150 pb-2.5 flex justify-between items-center">
                <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-[#0066b2]" /> Secure payment Gateway
                </h4>
                <button
                  onClick={() => setActiveCheckout(null)}
                  className="p-1 hover:bg-gray-100 rounded text-gray-400"
                >
                  ✕
                </button>
              </div>

              <div className="text-xs font-bold text-gray-700 space-y-2">
                <span className="text-[10px] text-gray-400 block uppercase tracking-wider leading-none">Bill Account</span>
                <p className="uppercase font-semibold text-gray-800">{activeCheckout.item}</p>
                <p className="text-sm font-black text-blue-700">Clearing Balance: ₹{(activeCheckout.amount - activeCheckout.paid).toLocaleString("en-IN")}</p>
              </div>

              <form onSubmit={handleCheckoutSubmit} className="space-y-3 text-xs font-semibold text-gray-700">
                <div>
                  <label className="block text-[10px] text-gray-400 font-extrabold uppercase mb-1">Debit / Credit Card Number</label>
                  <input
                    id="checkout-card-num"
                    type="text"
                    required
                    placeholder="4000 1234 5678 9010"
                    maxLength={19}
                    value={checkoutCard}
                    onChange={(e) => setCheckoutCard(e.target.value)}
                    className="w-full text-xs px-2.5 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:outline-hidden bg-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] text-gray-400 font-extrabold uppercase mb-1">Exp Date (MM/YY)</label>
                    <input
                      id="checkout-card-exp"
                      type="text"
                      required
                      placeholder="12/28"
                      maxLength={5}
                      value={checkoutMonth}
                      onChange={(e) => setCheckoutMonth(e.target.value)}
                      className="w-full text-xs px-2.5 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:outline-hidden bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 font-extrabold uppercase mb-1">CVV Pin</label>
                    <input
                      id="checkout-card-cvv"
                      type="password"
                      required
                      placeholder="***"
                      maxLength={3}
                      value={checkoutCvv}
                      onChange={(e) => setCheckoutCvv(e.target.value)}
                      className="w-full text-xs px-2.5 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:outline-hidden bg-white"
                    />
                  </div>
                </div>

                <button
                  id="checkout-btn-pay"
                  type="submit"
                  className="w-full bg-[#0066b2] hover:bg-[#005594] text-white py-2.5 rounded font-bold cursor-pointer transition-colors shadow-xs uppercase tracking-wider text-[11px] mt-1"
                >
                  Authorize Payment Clearance
                </button>
              </form>
            </div>
          )}

          {/* Receipt Viewport */}
          {receiptRecord && !activeCheckout && (
            <div id="fees-receipt-view" className="bg-white p-4 rounded-lg border border-gray-150 shadow-xs font-sans space-y-4">
              <div className="border-b border-dashed border-gray-200 pb-3 text-center">
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">Institutional Invoice Clearance</span>
                <h4 className="text-xs font-bold text-gray-800 uppercase mt-1">Cleared Payment Receipt</h4>
                <p className="text-[9px] text-gray-400 font-semibold italic mt-0.5">Reference ID: REC-2026-{receiptRecord.id.toUpperCase()}</p>
              </div>

              <div className="text-xs font-semibold text-gray-600 space-y-2">
                <div className="flex justify-between">
                  <span>Student Name:</span>
                  <span className="text-gray-900 font-bold uppercase">{profile?.name || "PRABHU KUMAR B V"}</span>
                </div>
                <div className="flex justify-between">
                  <span>Roll Number:</span>
                  <span className="text-gray-900 font-bold uppercase">{profile?.rollNo || "1CR25MC073"}</span>
                </div>
                <div className="flex justify-between pb-1.5 border-b border-gray-100">
                  <span>Billed Account:</span>
                  <span className="text-gray-900 font-bold uppercase text-right max-w-40">{receiptRecord.item}</span>
                </div>
                
                <div className="flex justify-between pt-1.5">
                  <span>Incurred Amount:</span>
                  <span className="text-gray-900">₹{receiptRecord.amount.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between text-[#007a53] font-bold">
                  <span>Total Settled:</span>
                  <span>₹{receiptRecord.paid.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between border-t border-dashed border-gray-200 pt-2 font-bold text-gray-800">
                  <span>Outstanding Bal:</span>
                  <span>₹0</span>
                </div>
              </div>

              <div className="bg-emerald-50 border border-emerald-150 p-2.5 rounded text-center text-xs text-emerald-800 font-bold">
                ✓ Fully Settled Invoice &bull; Online Clearance Secured
              </div>

              <button
                id="receipt-close-btn"
                onClick={() => setReceiptRecord(null)}
                className="w-full text-center border border-gray-250 text-gray-600 hover:bg-gray-100 py-1.5 rounded cursor-pointer font-bold text-[10px] uppercase tracking-wider"
              >
                Close Receipt View
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}



"use client" // Indique que ce composant est un Client Component dans Next.js (peut utiliser les Hooks d'état et d'effet).

import { useEffect, useState } from "react"; // Importe les hooks React pour gérer l'état et les effets secondaires.
import api from "./api"; // Importe une instance d'Axios ou une fonction pour les appels API (doit être défini dans './api').
import toast from "react-hot-toast"; // Importe la librairie pour afficher des notifications (toasts).
import { Activity, ArrowDownCircle, ArrowUpCircle, Pencil, PlusCircle, Trash, TrendingDown, TrendingUp, Wallet } from "lucide-react"; // Importe les icônes nécessaires.
import { tree } from "next/dist/build/templates/app-page";

// Définit le type pour une transaction.
type Transaction = {
  id: string;
  text : string; 
  amount : number; // Montant de la transaction (positif pour revenu, négatif pour dépense).
  created_at : string 
}


export default function Home() {

  // Déclare un état local 'transactions' initialisé avec un tableau vide.
  // Cet état stockera la liste des transactions récupérées depuis l'API.
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [text, setText] = useState<string>("")
  const [amount, setAmount] = useState<number | "">("")
  const [loading, setIsLoading] = useState(false)
  const [isEditMode, setIsEditMode] = useState(false); // Détermine si on est en mode modification, sinon mode ajout
  const [editId, setEditId] = useState<string | null>(null); // ID de la transaction à modifier




  // Fonction asynchrone pour récupérer les transactions depuis l'API.
  const getTransactions = async() => {
    try{
      // Fait un appel GET à l'endpoint "transactions/" en utilisant l'instance 'api'.
      // Le résultat attendu est un tableau de 'Transaction'.
      const res = await api.get<Transaction[]>("transactions/")
      // Met à jour l'état 'transactions' avec les données reçues.
      setTransactions(res.data)
      // Affiche une notification de succès.
      toast.success("Transactions chargées")
    }
    catch(error){
      // En cas d'erreur pendant l'appel API.
      console.log("Erreur chargement transactions", error) // Affiche l'erreur dans la console.
      // Affiche une notification d'erreur.
      toast.error("Erreur chargement")
    }
  }


const Addtransaction = async() => {
    if (!text || amount == "" || isNaN(Number(amount))) {
      toast.error("Merci de remplir texte et montant valides")
      return
    }
    setIsLoading(true)
    try{

      const res = await api.post<Transaction>(`transactions/`, {
        text,
        amount : Number(amount)
      })
      // Met à jour l'état 'transactions' avec les données reçues.
      getTransactions()
      const modal = document.getElementById('my_modal_4') as HTMLDialogElement
      if (modal) {
        modal.close()
      }
      // Affiche une notification de succès.
      toast.success("Transactions ajoutée avec succès")
      setText("")
      setAmount("")
    }
    catch(error){
      // En cas d'erreur pendant l'appel API.
      console.log("Erreur ajout transactions", error) // Affiche l'erreur dans la console.
      // Affiche une notification d'erreur.
      toast.error("Erreur ajout")
    }finally{
      setIsLoading(false)
    }
  }

// Fonction pour supprimer une transaction 
const deleteTransaction = async(id:string) => {
    try{

      await api.delete(`transactions/${id}/`)
      // Met à jour l'état 'transactions' avec les données reçues.
      getTransactions()
      // Affiche une notification de succès.
      toast.success("Transactions chargées")
    }
    catch(error){
      // En cas d'erreur pendant l'appel API.
      console.log("Erreur suppression transactions", error) // Affiche l'erreur dans la console.
      // Affiche une notification d'erreur.
      toast.error("Erreur suppression")
    }
  }
  


  // Ouvre le modal de modification en remplissant le formulaire avec les données de la transaction sélectionnée
  const openEditModal = (transaction : Transaction) => {
    setIsEditMode(true) // Active le mode édition
    setEditId(transaction.id) // Enregistre l’ID à modifier
    setText(transaction.text) // Pré-remplit le champ texte
    setAmount(transaction.amount) // Pré-remplit le champ montant*

    const modal = document.getElementById('my_modal_4') as HTMLDialogElement;
    if (modal) {
      modal.showModal(); // ouvre le modal
    }
  }

// Fonction pour reinitialiser les champs
const resetForm = () => {
  setText("");
  setAmount("");
  setIsEditMode(false);
  setEditId(null);
};

// Fonction pour modifier une transaction
const updateTransaction = async() => {
  if(!editId || !text || amount === "" || isNaN(Number(amount))){
    toast.error("Merci de remplir les champs valides");
    return;
  }

  setIsLoading(true)
  try {
    await api.put<Transaction>(`transactions/${editId}/`, {
      text,
      amount: Number(amount),
    })
    toast.success("Transaction modifiée avec succès");
    getTransactions(); // Recharge la liste
    const modal = document.getElementById('my_modal_4') as HTMLDialogElement;
    if (modal) modal.close();
    resetForm(); // Réinitialise le formulaire
  } catch (error) {
    console.error("Erreur modification transaction", error);
    toast.error("Erreur modification");
  }finally{
    setIsLoading(false);
  }
}

  useEffect(() => {
    getTransactions()
  }, []);

  // --- Calculs des statistiques financières ---

  // Crée un tableau contenant uniquement les montants des transactions.
  const amounts = transactions.map((t) => Number(t.amount) || 0)

  // Calcule le solde total (Balance) en additionnant tous les montants.
  const balance = amounts.reduce((acc, item) => acc + item, 0) || 0

  // Calcule le revenu total (Income) :
  // 1. Filtre pour ne garder que les montants positifs (revenus).
  // 2. Les additionne.
  const income = amounts.filter((a) => a > 0).reduce((acc, item) => acc + item, 0) || 0

  // Calcule la dépense totale (Expense) :
  // 1. Filtre pour ne garder que les montants négatifs (dépenses).
  // 2. Les additionne.
  const expense = amounts.filter((a) => a < 0).reduce((acc, item) => acc + item, 0) || 0

  // Calcule le ratio Dépenses/Revenus en pourcentage.
  // Si 'income' est > 0, calcule (|expense| / income) * 100 et limite le résultat à 100%.
  // Sinon, le ratio est 0.
  const ratio = income > 0 ? Math.min((Math.abs(expense) / income) * 100, 100) : 0

  // Fonction utilitaire pour formater une chaîne de date en un format lisible.
  const formatDate = (dateString: string) => {
    const d = new Date(dateString); // Crée un objet Date.
    // Retourne la date formatée en français (fr-FR) avec l'année, le mois abrégé, le jour, l'heure et la minute.
    return d.toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "short",
      "day": "numeric",
      hour : "2-digit",
      minute: "2-digit"
    })
  };

  return (
  <div className="w-2/3 flex flex-col gap-4">
    <div className="flex justify-between rounded-2xl border-2 border-warning/10 border-dashed bg-warning/5 p-5">
      <div className="flex flex-col gap-1">
          <div className="badge badge-soft">
            <Wallet className="w-4 h-4"/>
            Votre solde
          </div>
        <div className="stat-value">
          {balance.toFixed(2)}
      </div>
      </div>
        <div className="flex flex-col gap-1">
          <div className="badge badge-soft badge-success">
            <ArrowUpCircle className="w-4 h-4"/>
            Revenus
          </div>
        <div className="stat-value">
          {income.toFixed(2)}
        </div>
      </div>
      <div className="flex flex-col gap-1">
          <div className="badge badge-soft badge-error">
            <ArrowDownCircle className="w-4 h-4"/>
            Depenses
          </div>
        <div className="stat-value">
          {expense.toFixed(2)}
        </div>
      </div>
    </div>

    <div className="rounded-2xl border-2 border-warning/10 border-dashed bg-warning/5 p-5">
      <div className="flex justify-between items-center mb-1">
          <div className="badge badge-soft badge-warning gap-1">
            <Activity/>
            Dépenses de Revenus
          </div>
          <div>{ratio.toFixed(0)} %</div>
      </div>

      <progress className="progress progress-warning w-full" value={ratio} max={100}>

      </progress>
    </div>

    {/* You can open the modal using document.getElementById('ID').showModal() method */}
  <button className="btn btn-warning" 
  onClick={() => (document.getElementById('my_modal_4') as HTMLDialogElement).showModal()}><PlusCircle/> Ajouter une transaction</button>


  <div className="rounded-2xl border-2 border-warning/10 border-dashed bg-warning/5 p-5">
    <table className="table">
      {/* head */}
      <thead>
        <tr>
          <th>#</th>
          <th>Description</th>
          <th>Montant</th>
          <th>Date</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {transactions.map((t, index) => (
          <tr key={t.id}>
            <th>{ index + 1}</th>
            <td>{t.text}</td>
            <td className="font-semibold flex items-center gap-2">{t.amount > 0 ? (
              <TrendingUp className="text-success w-6 h-6"/>
              ):( <TrendingDown className="text-error w-6 h-6"/> )}

              {t.amount < 0 ? `${t.amount}`: `${t.amount}`}
            </td>
            <td>{formatDate(t.created_at)}</td>
            <td>
              <button onClick={() => deleteTransaction(t.id)} className="btn btn-sm btn-error btn-soft" title="Supprimer">
                <Trash className="w-4 h-4"/>
              </button>
            </td>
            <td>
              <button onClick={() => openEditModal(t)} className="btn btn-sm btn-warning btn-soft" title="Modifier">
                <Pencil className="w-4 h-4" />
              </button>
            </td>
          </tr>
        ))}

      </tbody>
    </table>
  </div>

    <dialog id="my_modal_4" className="modal backdrop-blur">
      <div className="modal-box border-2 border-warning/10 border-dashed w-11/12 max-w-5xl">
        <form method="dialog">
          <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2 text-white" onClick={resetForm}>X</button>
        </form>
        <h3 className="font-bold text-lg">{isEditMode ? "Modifier une transaction" : "Ajouter une transaction"}</h3>
        <div className="flex flex-col gap-4 mt-4">
          <div className="flex flex-col gap="></div>
          <label className="label">Texte</label>
          <input type="text" name="texte" placeholder="Entrez le texte" value={text} onChange={(e) => setText(e.target.value)} className="input w-full"/>
        </div>
        <div className="flex flex-col gap-4 mt-4">
          <div className="flex flex-col gap="></div>
          <label className="label">Montant (négatif - dépense, positif - revenu )</label>
          <input type="number" name="amount" placeholder="Entrez le montant" value={amount} onChange={(e) => setAmount(e.target.value === "" ? "" : Number(e.target.value))} className="input w-full"/>
        </div>
        <button onClick={isEditMode ? updateTransaction : Addtransaction} disabled={loading} 
        className="w-full btn btn-warning mt-2">
        {isEditMode ? (
          <>
          ✏️ Modifier
          </>
        ) : (
          <>
            <PlusCircle className="w-4 h-4" /> Ajouter
          </>
        )}
        </button>
      </div>
    </dialog>
  </div>

  
  );
}

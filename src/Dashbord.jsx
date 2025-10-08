import React from "react";
import { Link, useNavigate } from "react-router";
import { useState, useEffect } from "react";
import './input.css';

function Dashbord() {
    // État pour stocker les données de l'utilisateur
    const [userData, setUserData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    // ----------------------------------------------------
    // LOGIQUE DE DÉCONNEXION
    // ----------------------------------------------------
    const handleLogout = () => {
        // 1. Nettoyer le Local Storage
        localStorage.removeItem('userEmail');
        localStorage.removeItem('userId');
        
        // 2. Rediriger vers la page de connexion
        navigate('/connexion'); 
    };

    // ----------------------------------------------------
    // LOGIQUE DE RÉCUPÉRATION DES DONNÉES DU PROFIL
    // ----------------------------------------------------
    useEffect(() => {
        const userId = localStorage.getItem('userId');
        
        // 1. Protection de la route : Si pas d'ID, on redirige
        if (!userId) {
            navigate('/connexion');
            return;
        }

        const fetchUserData = async () => {
            try {
                const response = await fetch(`http://127.0.0.1:5000/api/profil/${userId}`);
                
                if (response.status === 200) {
                    const data = await response.json();
                    setUserData(data); // Stocke les données
                } else if (response.status === 404) {
                    setError("Profil utilisateur introuvable.");
                    handleLogout(); // Déconnecter si l'ID n'existe plus
                } else {
                    setError("Erreur lors du chargement des données.");
                }
            } catch (err) {
                console.error("Erreur réseau/API:", err);
                setError("Impossible de contacter le serveur.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchUserData();
    }, [navigate]); // La dépendance [navigate] assure que le hook est stable

    
    // ----------------------------------------------------
    // AFFICHAGE EN COURS DE CHARGEMENT / ERREUR
    // ----------------------------------------------------
    if (isLoading) {
        return <div className="text-center mt-20 text-xl">Chargement du profil...</div>;
    }

    if (error) {
        return <div className="text-center mt-20 text-red-600 text-xl">{error}</div>;
    }

    // Si les données sont nulles (et qu'il n'y a pas d'erreur), c'est étrange, on peut rediriger par sécurité
    if (!userData) {
         return <div className="text-center mt-20 text-red-600 text-xl">Erreur critique de profil.</div>;
    }

    const handleDelete = async () => {
        if (!window.confirm("Êtes-vous sûr de vouloir supprimer définitivement votre compte ? Cette action est irréversible.")) {
            return; // Annuler si l'utilisateur change d'avis
        }

        const userId = localStorage.getItem('userId');
        
        try {
            const response = await fetch(`http://127.0.0.1:5000/api/profil/supprimer/${userId}`, {
                method: 'DELETE'
            });

            if (response.status === 200) {
                alert("Votre compte a été supprimé avec succès.");
                // Nettoyer la session et rediriger vers la page d'accueil/connexion
                handleLogout(); 
            } else {
                const data = await response.json();
                alert(`Erreur de suppression: ${data.message || 'Erreur inconnue.'}`);
            }

        } catch (error) {
            console.error('Erreur de suppression:', error);
            alert("Erreur réseau ou serveur lors de la suppression du compte.");
        }
    };


    // ----------------------------------------------------





    // ----------------------------------------------------
    // RENDER FINAL DES DONNÉES
    // -----
    return (
        <>
            <body className="font-[Roboto]">
                <header className="bg-black px-6 py-2 flex justify-between">
                    <span className="text-white font-bold text-2xl">Dashbord</span>
                    <button className="bg-red-500 px-4 py-1 hover:bg-[#EE0000]" onClick={handleLogout}>Deconnexion</button>
                </header>
                <div className="bg-[url(/bgD.jpg)] bg-cover bg-center mt-5 h-30 w-[80%] mx-auto"></div>
                <div className="h-[70vh] flex justify-center items-center w-auto">
                    <div className="shadow-2xl p-6 rounded-2xl">
                        <h1 className="text-xl font-semibold mb-10 text-center">Informations de l'utilisateur</h1>
                        <div className="flex flex-col gap-6">
                            <div className="flex gap-2">
                                <span className="font-semibold">Nom :</span>
                                <span>{userData.nom}</span>
                            </div>
                            <div className="flex gap-2">
                                <span className="font-semibold">Prénoms :</span>
                                <span>{userData.prenom}</span>
                            </div>
                            <div className="flex gap-2">
                                <span className="font-semibold">Email :</span>
                                <span>{userData.email}</span>
                            </div>
                            <div className="flex gap-2">
                                <span className="font-semibold">Age :</span>
                                <span>{userData.age}ans</span>
                            </div>
                            
                        </div>
                        <div className="flex justify-end mt-8">
                            <button className="bg-yellow-300 p-1 rounded-sm mr-2 text-white hover:bg-yellow-400" onClick={() => navigate('/modifier-profil')}>Modifier</button>
                            <button className="bg-red-500 p-1 rounded-sm text-white hover:bg-[#EE0000]" onClick={handleDelete}>Supprimer</button>
                        </div>
                    </div>
                </div>
            </body>
        </>
    );
}
export default Dashbord
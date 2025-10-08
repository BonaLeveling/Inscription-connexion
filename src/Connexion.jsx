import React, { useState } from "react";
// 🛑 CORRECTION : Utiliser "react-router-dom"
import { Link, useNavigate } from "react-router"; 
import './input.css'; 
// import Inscription from "./Inscription.jsx"; // 🛑 Vous n'avez pas besoin d'importer le composant ici

function Connexion() {

    const Pregex = /[^\p{L}\p{N}_@-]/gu;
    
    const handle = (event) => {
        const input = event.target;
        const inputName = input.name;
        
        if (inputName === 'password') {
            input.value = input.value.replace(Pregex, '');    
        }  
    };
    
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const toTitleCase = (str) => {
        if (!str) return '';
        
        // 1. Mettre toute la chaîne en minuscules pour commencer.
        const lower = str.toLowerCase();
        return lower
    };
    const handleTitleCase = (setter, value) => {
        const formattedValue = toTitleCase(value);
        setter(formattedValue);
    };

    const navigate = useNavigate();
    
    // 🛑 CORRECTION : La fonction doit être 'async' pour utiliser 'await'
    const handleSubmit = async (e) => { 
        e.preventDefault(); 
        setError(''); 

        const userData = {
            email: email,
            password: password
        };

        try {
            const response = await fetch('http://127.0.0.1:5000/api/connexion', {
                method: 'POST', 
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(userData), 
            });

            // Lire les données (catch pour les cas où la réponse n'est pas un JSON valide)
            const data = await response.json().catch(() => ({ message: "Erreur de connexion inconnue." }));

            if (response.status === 200) {
                 // 💡 AJOUT : Stocker les informations utilisateur pour le dashboard
                localStorage.setItem('userEmail', data.user_email);
                localStorage.setItem('userId', data.user_id); // On a besoin de l'ID ici!
                localStorage.setItem('userPrenom', data.user_prenom);
                console.log("Connexion réussie!", data);
                alert(`Connexion réussie ! Bienvenue ${data.user_prenom || 'utilisateur'}.`);
                // 🛑 Redirection vers le dashbord
                navigate('/dashboard'); 
            } else if (response.status === 401) {
                // Le backend envoie "Email ou mot de passe incorrect."
                setError(data.message || "Email ou mot de passe incorrect !");
                console.log("Connexion échouée :", data.message);
            } else {
                // Gérer les autres erreurs (400, 500, etc.)
                setError(data.message || "Une erreur inattendue est survenue.");
            }
        } catch (networkError) {
            // Gérer les erreurs réseau (serveur éteint, mauvaise URL, etc.)
            console.error('Erreur réseau : Le serveur backend est-il lancé ?', networkError);
            setError('Erreur: Connexion au serveur impossible. Vérifiez le backend.');
        }
    };
    

    return (
        <>
            <div className="bg-black py-4">
                <h1 className="text-2xl font-bold text-center text-white">Connexion</h1>
            </div>
            <div className="flex font-[Roboto]">
                <form action="#" method="post" onSubmit={handleSubmit} className="flex flex-col w-1/2 justify-center items-center h-[90vh] max-lg:w-screen">
                    <div className="flex flex-col shadow-2xl p-6 rounded-2xl max-sm:shadow-none max-sm:w-full">
                        
                        {/* Affichage de l'erreur */}
                        {error && (
                            <p className="text-red-500 text-sm mb-4 font-semibold text-center">
                                {error}
                            </p>
                        )}
                        
                        <div className="flex flex-col">
                            <label htmlFor="email">Email</label>
                            <input 
                                type="email" 
                                name="email" 
                                value={email} 
                                onChange={(e) => setEmail(e.target.value)} // OK
                                placeholder="Bona55@outlook.fr" 
                                className="border-1 border-black h-8 rounded-sm w-110 p-2 mb-2 max-sm:w-full" 
                                onBlur={() => handleTitleCase(setEmail, email)}
                                required
                            />
                        </div>  
                        <div className="flex flex-col">
                            <label htmlFor="password">Mot de passe</label>
                            <input 
                                type="password" 
                                name="password" 
                                value={password} 
                                placeholder="Mot de passe"
                                className="border-1 border-black h-8 rounded-sm w-110 p-2 mb-2 max-sm:w-full"
                                onInput={handle} 
                                onChange={(e) => setPassword(e.target.value)} // OK
                                required
                            />
                        </div> 
                        
                        <input 
                            type="submit" 
                            name="envoyer" 
                            value="Envoyer" 
                            className="mt-4 p-1 border-1 border-black rounded-full text-white bg-black w-110 mb-2 hover:-translate-y-0.5 duration-300 max-sm:w-full"
                        />
                        <Link to="/inscription" className="mx-auto text-xs text-[rgba(0,0,0,0.5)] hover:underline">S'inscrire</Link>
                    </div>  
                </form>
                <div className="w-1/2 h-screen bg-[url(/bgII.jpg)] bg-cover bg-center max-lg:hidden">
                </div>
            </div> 
        </>
    );
}

export default Connexion;
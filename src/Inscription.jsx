import React from "react";
import { useState } from "react";
import './input.css'; 
import { Link, useNavigate } from "react-router";
import Connexion from "./Connexion.jsx";
function Inscription() {

    const NPregex=/[^\p{L}-]/gu;
    const pPregex=/[^\p{L}\s-]/gu;
    const Pregex=/[^\p{L}\p{N}_@-]/gu;
    // Dans Inscription.jsx, à l'intérieur de la fonction Inscription()
    const toTitleCase = (str) => {
        if (!str) return '';
        
        // 1. Mettre toute la chaîne en minuscules pour commencer.
        const lower = str.toLowerCase();
        
        // 2. Remplacer la première lettre de chaque mot (séparé par un espace ou un tiret) par sa version majuscule.
        // (\b capture le début d'un mot)
        return lower.replace(/(^|\s|-)\S/g, (match) => match.toUpperCase());
    };
    const toTitleCase1 = (str) => {
        if (!str) return '';
        
        // 1. Mettre toute la chaîne en minuscules pour commencer.
        const lower = str.toLowerCase();
        return lower
    };

    const handle = (event) => {
        const input = event.target
        const inputName = input.name
        let regexToApply
        if (inputName === 'nom') {
            regexToApply = NPregex
        } else if (inputName === 'prenom') {
            regexToApply = pPregex
        } else if (inputName === 'password'|| inputName === 'confirmPassword') {
            regexToApply = Pregex

        }
        if (regexToApply) {
           input.value = input.value.replace(regexToApply, '');    
        }  
    }

    // State pour gérer les valeurs des inputs (Nom et Prénom et passwords)
    const [nom, setNom] = useState('');
    const [prenom, setPrenom] = useState('');
    const [password, setPassword] = useState('');
    const [email, setEmail] = useState('');
    const [age, setAge] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [passwordMatchError, setPasswordMatchError] = useState('');

    // Fonction pour appliquer la mise en forme au moment où l'utilisateur quitte le champ
    const handleTitleCase = (setter, value) => {
        const formattedValue = toTitleCase(value);
        setter(formattedValue);
    };
    const handleTitleCase1 = (setter, value) => {
        const formattedValue = toTitleCase1(value);
        setter(formattedValue);
    };
    
    const navigate = useNavigate();

    const handleSubmit = (e) => {
        // 1. 🛑 ÉTAPE INDISPENSABLE : Empêche le rechargement du navigateur
        e.preventDefault(); 

        // 2. Récupérer les données du formulaire 
        const userData = {
            nom: nom, 
            prenom: prenom,
            age: age,
            email: email,
            password: password
            // Nous n'envoyons PAS confirmPassword au backend
        };

        // 3. Effectuer la validation finale (par exemple, la vérification de mot de passe)
        if (password !== confirmPassword) {
            setPasswordMatchError("Les mots de passe ne correspondent pas !"); 
            return; // Arrêter le processus
        }

        fetch('http://127.0.0.1:5000/api/inscription', {
        method: 'POST', 
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData), 
            })
            .then(response => {
                // Gérer la réponse de Flask (statut 201, 400, 409, etc.)
                if (response.status === 201) {
                    console.log("Inscription réussie! Redirection...");
                    alert("Inscription réussie ! Vous pouvez vous connecter.");
                    // TODO: utiliser le hook useNavigate pour rediriger vers '/connexion'
                    navigate('/connexion');
                } else if (response.status === 409) {
                    // Conflit (Email déjà utilisé)
                    return response.json().then(data => {
                        alert(`Erreur 409: ${data.message}`);
                    });
                } else {
                    // Gérer les erreurs génériques (400, 500)
                    return response.json().then(data => {
                        console.error("Erreur d'inscription:", data.message);
                        alert(`Erreur: ${data.message || "Une erreur inattendue est survenue."}`);
                    });
                }
            })
            .catch(error => {
                // Gérer les erreurs réseau (ex: serveur Flask éteint)
                console.error('Erreur réseau : Le serveur backend est-il lancé ?', error);
                alert('Erreur: Connexion au serveur impossible. Veuillez réessayer plus tard.');
            });
        };

        
        // 4. Si la validation passe, envoyer les données au serveur (via fetch, axios, etc.)
        console.log("Formulaire prêt à être envoyées !");

    return (
        <>
            <div className="bg-black py-4">
                <h1 className="text-2xl font-bold text-center text-white">Inscription</h1>
            </div>
            <div className="flex font-[Roboto]">
                <form action="#" method="post"  onSubmit={handleSubmit} className="flex flex-col w-1/2 justify-center items-center h-screen max-lg:w-screen">
                    <div className="flex flex-col shadow-2xl p-6 rounded-2xl max-sm:shadow-none max-sm:w-full">
                        <div className="flex flex-col">
                            <label htmlFor="nom">Nom</label>
                            <input type="text" name="nom" placeholder="Drobo" value={nom} className="border-1 border-black h-8 rounded-sm w-110 p-2 mb-2 max-sm:w-full" onInput={handle} onChange={(e) => setNom(e.target.value)} onBlur={() => handleTitleCase(setNom, nom)} required/>
                        </div>
                        <div className="flex flex-col">
                            <label htmlFor="prenom">Prénoms</label>    
                            <input type="text" name="prenom" placeholder="Isaac" value={prenom} className="border-1 border-black h-8 rounded-sm w-110 p-2 mb-2 max-sm:w-full" onInput={handle} onChange={(e) => setPrenom(e.target.value)} onBlur={() => handleTitleCase(setPrenom, prenom)} required/>
                        </div>
                        <div className="flex flex-col">
                            <label htmlFor="age">Age</label>    
                            <input type="number" name="age" placeholder="19" value={age} className="border-1 border-black h-8 rounded-sm w-110 p-2 mb-2 max-sm:w-full" onChange={(e) => setAge(e.target.value)} required/>
                        </div>
                        <div className="flex flex-col">
                            <label htmlFor="email">Email</label>
                            <input type="email" name="email" placeholder="Bona55@outlook.fr" value={email} className="border-1 border-black h-8 rounded-sm w-110 p-2 mb-2 max-sm:w-full" onChange={(e) => setEmail(e.target.value)} onBlur={() => handleTitleCase1(setEmail, email)} required/>
                        </div>   
                        <div className="flex flex-col">
                            <label htmlFor="password">Mot de passe</label>
                            <input type="password" name="password" value={password} placeholder="Mot de passe"className="border-1 border-black h-8 rounded-sm w-110 p-2 mb-2 max-sm:w-full"onInput={handle} onChange={(e) => setPassword(e.target.value)} required/>
                        </div>  
                        <div>
                            <label htmlFor="password" className="flex flex-col">Confirmer le mot de passe</label>
                            <input type="password" name="confirmPassword" value={confirmPassword} placeholder="Confirmer le mot de passe"className="border-1 border-black h-8 rounded-sm w-110 p-2 mb-2 max-sm:w-full"onInput={handle} onChange={(e) => setConfirmPassword(e.target.value)} required/>
                            {passwordMatchError && (
                                <p className="text-red-500 text-sm mt-[-8px] mb-2 font-semibold">
                                    {passwordMatchError}
                                </p>
                            )}
                        </div>                       
                        <div className="flex gap-2 mt-6 w-110 max-sm:w-full">
                            <input type="checkbox" name="checkbox" required/>
                            <label htmlFor="checkbox" className="text-xs">Accepter les conditions d'utilisation</label>
                        </div>
                        <input type="submit" name="envoyer" value="Envoyer" className="mt-4 p-1 border-1 border-black rounded-full text-white bg-black w-110 mb-2 hover:-translate-y-0.5 duration-300 max-sm:w-full"/>
                        <Link to="/connexion" className="mx-auto text-xs text-[rgba(0,0,0,0.5)] hover:underline">Se connecter</Link>
                    </div>   
                </form>
                <div className="w-1/2 h-screen bg-[url(/bgI.jpg)] bg-cover bg-center max-lg:hidden">
                </div>
            </div>  
        </>
    )  
}
export default Inscription
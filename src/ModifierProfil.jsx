import React from "react";
import { useState, useEffect } from "react";
import './input.css'; 
import { Link, useNavigate } from "react-router"; 

function ModifierProfil() {
    const navigate = useNavigate();
    const [userData, setUserData] = useState({ nom: '', prenom: '', email: '', age: '' });
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const userId = localStorage.getItem('userId');

    const [nom, setNom] = useState('');
    const [prenom, setPrenom] = useState('');
    const [password, setPassword] = useState('');
    const [email, setEmail] = useState('');
    const [age, setAge] = useState('');

    const NPregex=/[^\p{L}-]/gu;
    const pPregex=/[^\p{L}\s-]/gu;
    const handle = (event) => {
        const input = event.target
        const inputName = input.name
        let regexToApply
        if (inputName === 'nom') {
            regexToApply = NPregex
        } else if (inputName === 'prenom') {
            regexToApply = pPregex
        } 

        if (regexToApply) {
           input.value = input.value.replace(regexToApply, '');    
        }  
    }

    const handleTitleCase = (setter, value) => {
        const formattedValue = toTitleCase(value);
        setter(formattedValue);
    };
    const handleTitleCase1 = (setter, value) => {
        const formattedValue = toTitleCase1(value);
        setter(formattedValue);
    };

    // ----------------------------------------------------
    // ÉTAPE 1: CHARGER LES DONNÉES ACTUELLES
    // ----------------------------------------------------
    useEffect(() => {
        if (!userId) {
            navigate('/connexion');
            return;
        }

        const fetchCurrentData = async () => {
            try {
                const response = await fetch(`http://127.0.0.1:5000/api/profil/${userId}`);
                if (response.status === 200) {
                    const data = await response.json();
                    // Pré-remplir le formulaire avec les données existantes
                    setUserData(data); 
                } else {
                    setError("Erreur : Profil introuvable.");
                }
            } catch (err) {
                setError("Impossible de charger les données du serveur.");
            }
        };

        fetchCurrentData();
    }, [userId, navigate]);


    // Gère les changements dans les champs du formulaire
    const handleChange = (e) => {
        const { name, value } = e.target;
        setUserData(prevData => ({
            ...prevData,
            [name]: value
        }));
    };

    // ----------------------------------------------------
    // ÉTAPE 2: SOUMETTRE LES MODIFICATIONS (PUT)
    // ----------------------------------------------------
    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');

        try {
            const response = await fetch(`http://127.0.0.1:5000/api/profil/modifier/${userId}`, {
                method: 'PUT', 
                headers: {
                    'Content-Type': 'application/json',
                },
                // On envoie toutes les données du formulaire
                body: JSON.stringify(userData), 
            });

            const data = await response.json();

            if (response.status === 200) {
                setMessage(data.message || "Modification réussie !");
                // Optionnel : rediriger après 2 secondes pour voir le message
                setTimeout(() => navigate('/dashboard'), 2000); 
            } else {
                // Gère les erreurs du backend (409 Conflict pour email déjà utilisé, 400, 500)
                setError(data.message || "Échec de la modification.");
            }

        } catch (err) {
            setError('Erreur réseau : Vérifiez la connexion au serveur.');
        }
    };

    return (
        <div className="flex justify-center items-center h-screen bg-gray-100">
            <form onSubmit={handleSubmit} className="bg-white p-8 rounded shadow-md  w-96">
                <h2 className="text-2xl font-bold mb-6 text-center">Modifier mon Profil</h2>
                
                {message && <p className="text-green-600 mb-4">{message}</p>}
                {error && <p className="text-red-600 mb-4">{error}</p>}

                {/* Champ Nom */}
                <div className="mb-4">
                    <label htmlFor="nom" className="block text-gray-700">Nom</label>
                    <input type="text" name="nom" value={userData.nom || nom} onChange={handleChange} onInput={handle} required className="w-full p-2 border rounded"/>
                </div>
                
                {/* Champ Prénom */}
                <div className="mb-4">
                    <label htmlFor="prenom" className="block text-gray-700">Prénom</label>
                    <input type="text" name="prenom" value={userData.prenom} onChange={handleChange} onInput={handle} required className="w-full p-2 border rounded"/>
                </div>

                 {/* Champ Email */}
                <div className="mb-4">
                    <label htmlFor="email" className="block text-gray-700">Email</label>
                    <input type="email" name="email" value={userData.email} onChange={handleChange} required className="w-full p-2 border rounded"/>
                </div>

                 {/* Champ Age */}
                <div className="mb-4">
                    <label htmlFor="age" className="block text-gray-700">Âge</label>
                    <input type="number" name="age" value={userData.age || ''} onChange={handleChange} className="w-full p-2 border rounded"/>
                </div>
                
                <button type="submit" className="bg-blue-500 text-white p-2 rounded w-full hover:bg-blue-600">
                    Enregistrer les modifications
                </button>

                <button type="button" onClick={() => navigate('/dashboard')} className="mt-2 text-center text-sm text-gray-500 w-full hover:underline">
                    Annuler et retourner au Dashboard
                </button>
            </form>
        </div>
    )
}
export default ModifierProfil
from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_bcrypt import Bcrypt
from flask_sqlalchemy import SQLAlchemy

# Crée l'application Flask
app = Flask(__name__)
CORS(app)
bcrypt = Bcrypt(app)

# 1. 🛑 CONFIGURATION DE LA BASE DE DONNÉES
# Utilisation de SQLite (fichier site.db dans le dossier backend)
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///site.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False 
db = SQLAlchemy(app) # Initialisation de SQLAlchemy

#2. 🛑 MODÈLE UTILISATEUR (La structure de la table 'user')
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    nom = db.Column(db.String(50), nullable=False)
    prenom = db.Column(db.String(50), nullable=False)
    # L'email doit être unique pour éviter les doublons
    email = db.Column(db.String(120), unique=True, nullable=False) 
    # Hash du mot de passe
    password_hash = db.Column(db.String(128), nullable=False) 
    # Ajout de l'âge car votre formulaire React l'envoie
    age = db.Column(db.Integer, nullable=True) 

    def __repr__(self):
        return f"User('{self.prenom} {self.nom}', '{self.email}')"

# 3. 🛑 CRÉATION DES TABLES
# Crée le fichier site.db et les tables si elles n'existent pas.
with app.app_context():
    db.create_all()

@app.route('/api/inscription', methods=['POST'])
def inscription():
    """Gère la requête d'inscription (POST) envoyée par le formulaire React."""
    
    # 1. Récupérer les données envoyées par React (elles arrivent en JSON)
    data = request.get_json()
    
    if not data:
        return jsonify({"message": "Données manquantes dans la requête"}), 400

    # 2. Extraction des champs
    nom = data.get('nom')
    prenom = data.get('prenom')
    email = data.get('email')
    password = data.get('password')
    age = data.get('age')
    confirmPassword = data.get('confirmPassword')

     # 3. 🛑 VÉRIFICATION D'UNICITÉ DE L'EMAIL
    user_exists = User.query.filter_by(email=email).first()
    if user_exists:
        return jsonify({"message": "Cet email est déjà utilisé."}), 409 # 409 Conflict

    
    # --- C'est ici que nous allons ajouter la logique à l'étape suivante ---
    
    print(f"Nouvelle inscription reçue: {nom} {prenom}, Email: {email}")
    # 4. 🔑 TRAITEMENT DES DONNÉES : HACHAGE DU MOT DE PASSE (CRITIQUE)
    try:
        # Hache le mot de passe. .decode('utf-8') est utilisé pour obtenir une chaîne de caractères
        # au lieu d'un objet binaire (byte string), ce qui est nécessaire pour l'enregistrement.
        hashed_password = bcrypt.generate_password_hash(password).decode('utf-8')
    except Exception as e:
        print(f"Erreur de hachage: {e}")
        return jsonify({"message": "Erreur interne lors du traitement du mot de passe."}), 500
    # 5. 💾 CRÉATION ET ENREGISTREMENT DE L'UTILISATEUR
    new_user = User(
        nom=nom,
        prenom=prenom,
        email=email,
        password_hash=hashed_password, # On enregistre le hash, PAS le mot de passe en clair
        age=age
        )
    
    try:
        db.session.add(new_user)
        db.session.commit()
    except Exception as e:
        db.session.rollback() # Annule les changements en cas d'erreur DB
        print(f"Erreur DB lors de l'enregistrement: {e}")
        return jsonify({"message": "Erreur serveur lors de l'enregistrement."}), 500

    print(f"✅ Nouvel utilisateur enregistré: {email}")
    
    # 6. Réponse de Succès
    return jsonify({
        "message": "Inscription réussie !",
        "user_email": email
    }), 201
@app.route('/api/connexion', methods=['POST'])
def connexion():
    """Gère la requête de connexion (POST) : vérifie les identifiants de l'utilisateur."""

    data = request.get_json()
    

    # 1. Extraction des champs (Email et Mot de passe sont les seuls requis)
    email = data.get('email')
    password = data.get('password')
    prenom = data.get('prenom')
    
    # 2. Validation des champs de base
    if not all([email, password]):
        return jsonify({"message": "Veuillez fournir l'email et le mot de passe."}), 400
    
    # 3. Recherche de l'utilisateur dans la DB par email
    user = User.query.filter_by(email=email).first()
    
    # 4. Vérification de l'utilisateur et du mot de passe
    if user:
        # L'utilisateur existe : on compare le mot de passe soumis au hash stocké
        if bcrypt.check_password_hash(user.password_hash, password):
            
            # 5. Connexion réussie
            print(f"Connexion réussie pour l'utilisateur : {user.prenom}")
            return jsonify({
                "message": "Connexion réussie",
                "user_id": user.id,
                "user_email": user.email,
                "user_prenom": user.prenom
            }), 200 # 200 OK
        else:
            # Mot de passe incorrect
            print(f"Échec de la connexion pour {email}: Mot de passe incorrect")
            # Message générique pour des raisons de sécurité (ne pas confirmer l'existence de l'email)
            return jsonify({"message": "Email ou mot de passe incorrect."}), 401 # 401 Unauthorized
    else:
        # Utilisateur non trouvé
        print(f"Échec de la connexion : Email non trouvé: {email}")
        return jsonify({"message": "Email ou mot de passe incorrect."}), 401 # 401 Unauthorized
    
    # Dans app.py, après la fonction connexion()

@app.route('/api/profil/<int:user_id>', methods=['GET'])
def get_profil(user_id):
    """Récupère les informations publiques d'un utilisateur par son ID."""
    
    user = User.query.get(user_id)
    
    if not user:
        return jsonify({"message": "Utilisateur non trouvé."}), 404

    # Retourne les données que le dashboard a besoin (NE JAMAIS inclure password_hash)
    return jsonify({
        "id": user.id,
        "nom": user.nom,
        "prenom": user.prenom,
        "email": user.email,
        "age": user.age
    }), 200

@app.route('/api/profil/modifier/<int:user_id>', methods=['PUT'])
def modifier_profil(user_id):
    """Permet à l'utilisateur de modifier son nom, prénom, email ou âge."""
    
    # 1. Récupérer l'utilisateur
    user = User.query.get(user_id)
    if not user:
        return jsonify({"message": "Utilisateur non trouvé."}), 404

    data = request.get_json()
    if not data:
        return jsonify({"message": "Données de modification manquantes."}), 400

    try:
        # 2. Mettre à jour les champs (on utilise .get pour que les champs manquants restent inchangés)
        if 'nom' in data:
            user.nom = data.get('nom')
        if 'prenom' in data:
            user.prenom = data.get('prenom')
        
        # Le code pour l'email est plus complexe car il doit rester unique
        if 'email' in data and data.get('email') != user.email:
            # Vérifier si le nouvel email existe déjà
            if User.query.filter_by(email=data.get('email')).first():
                 return jsonify({"message": "Ce nouvel email est déjà utilisé par un autre compte."}), 409
            user.email = data.get('email')

        if 'age' in data:
            user.age = data.get('age')

        # 3. Enregistrer les modifications
        db.session.commit()
        
        return jsonify({"message": "Profil mis à jour avec succès.", "email": user.email}), 200

    except Exception as e:
        db.session.rollback()
        print(f"Erreur DB lors de la modification: {e}")
        return jsonify({"message": "Erreur serveur lors de la mise à jour."}), 500
    
    # Dans app.py, ajoutez à la suite

@app.route('/api/profil/supprimer/<int:user_id>', methods=['DELETE'])
def supprimer_profil(user_id):
    """Supprime le compte utilisateur de la base de données."""

    # 1. Récupérer l'utilisateur
    user = User.query.get(user_id)
    if not user:
        return jsonify({"message": "Utilisateur non trouvé."}), 404

    try:
        # 2. Supprimer et enregistrer
        db.session.delete(user)
        db.session.commit()
        
        # 3. Réponse de succès
        return jsonify({"message": "Compte supprimé définitivement."}), 200

    except Exception as e:
        db.session.rollback()
        print(f"Erreur DB lors de la suppression: {e}")
        return jsonify({"message": "Erreur serveur lors de la suppression."}), 500

if __name__ == '__main__':
    # Lance l'application sur http://127.0.0.1:5000/
    app.run(debug=True)




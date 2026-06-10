import { supabase } from '@/lib/supabase';
import { useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Text, TextInput,
    View,
} from 'react-native';

export default function EcranConnexion() {
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  async function seConnecter() {
    setErreur(null);
    setEnCours(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: motDePasse,
    });
    setEnCours(false);
    if (error) setErreur(error.message);
  }

  return (
    <View style={styles.conteneur}>
      <Text style={styles.titre}>Parent Preuve</Text>
      <Text style={styles.sousTitre}>Connexion à votre dossier</Text>

      <TextInput
        style={styles.champ}
        placeholder="Adresse e-mail"
        placeholderTextColor="#9aa0a6"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.champ}
        placeholder="Mot de passe"
        placeholderTextColor="#9aa0a6"
        secureTextEntry
        value={motDePasse}
        onChangeText={setMotDePasse}
      />

      {erreur ? <Text style={styles.erreur}>{erreur}</Text> : null}

      <Pressable
        style={[styles.bouton, enCours && styles.boutonInactif]}
        onPress={seConnecter}
        disabled={enCours}
      >
        {enCours ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <Text style={styles.boutonTexte}>Se connecter</Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  conteneur: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#F8F6F1', gap: 12 },
  titre: { fontSize: 28, fontWeight: '700', color: '#15233F', textAlign: 'center' },
  sousTitre: { fontSize: 15, color: '#5a5a5a', textAlign: 'center', marginBottom: 12 },
  champ: { backgroundColor: '#ffffff', borderRadius: 10, padding: 14, fontSize: 16, color: '#15233F', borderWidth: 1, borderColor: '#e2ddd0' },
  bouton: { backgroundColor: '#15233F', borderRadius: 10, padding: 16, alignItems: 'center', marginTop: 8 },
  boutonInactif: { opacity: 0.6 },
  boutonTexte: { color: '#ffffff', fontSize: 16, fontWeight: '600' },
  erreur: { color: '#9B2C2C', fontSize: 14, textAlign: 'center' },
});
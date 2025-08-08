// Simple i18n implementation for English and French
export interface Translations {
  [key: string]: string;
}

const translations = {
  en: {
    // Navigation
    'nav.dashboard': 'Dashboard',
    'nav.upload': 'Upload Data',
    'nav.smartwatch': 'Smartwatch',
    'nav.reports': 'Reports',
    'nav.logout': 'Logout',
    
    // Dashboard
    'dashboard.title': 'Health Dashboard',
    'dashboard.heartRate': 'Heart Rate',
    'dashboard.steps': 'Steps Today',
    'dashboard.sleep': 'Sleep',
    'dashboard.weight': 'Weight',
    'dashboard.bloodPressure': 'Blood Pressure',
    'dashboard.recentActivity': 'Recent Activity',
    'dashboard.healthTips': 'Personalized Health Tips',
    'dashboard.noData': 'No data available',
    
    // Health Data Entry
    'entry.title': 'Add Health Data',
    'entry.weight': 'Weight (kg)',
    'entry.systolic': 'Systolic',
    'entry.diastolic': 'Diastolic',
    'entry.glucose': 'Blood Glucose (mg/dL)',
    'entry.addData': 'Add Data',
    'entry.uploading': 'Adding...',
    'entry.uploadCsv': 'Upload CSV',
    'entry.chooseCsv': 'Choose CSV file',
    'entry.upload': 'Upload',
    
    // Alerts
    'alert.bloodPressureHigh': 'Blood pressure reading is above normal range',
    'alert.heartRateAbnormal': 'Heart rate is outside normal range',
    'alert.glucoseHigh': 'Blood glucose level is elevated',
    'alert.systemsNormal': 'All systems normal. No health alerts at this time.',
    
    // Auth
    'auth.login': 'Sign in',
    'auth.register': 'Create account',
    'auth.email': 'Email address',
    'auth.password': 'Password',
    'auth.firstName': 'First Name',
    'auth.lastName': 'Last Name',
    'auth.username': 'Username',
    'auth.confirmPassword': 'Confirm Password',
    
    // Common
    'common.success': 'Success',
    'common.error': 'Error',
    'common.loading': 'Loading...',
    'common.bpm': 'bpm',
    'common.kg': 'kg',
    'common.hours': 'hours',
    'common.steps': 'steps',
  },
  fr: {
    // Navigation
    'nav.dashboard': 'Tableau de bord',
    'nav.upload': 'Télécharger des données',
    'nav.smartwatch': 'Montre connectée',
    'nav.reports': 'Rapports',
    'nav.logout': 'Déconnexion',
    
    // Dashboard
    'dashboard.title': 'Tableau de bord santé',
    'dashboard.heartRate': 'Fréquence cardiaque',
    'dashboard.steps': 'Pas aujourd\'hui',
    'dashboard.sleep': 'Sommeil',
    'dashboard.weight': 'Poids',
    'dashboard.bloodPressure': 'Tension artérielle',
    'dashboard.recentActivity': 'Activité récente',
    'dashboard.healthTips': 'Conseils santé personnalisés',
    'dashboard.noData': 'Aucune donnée disponible',
    
    // Health Data Entry
    'entry.title': 'Ajouter des données de santé',
    'entry.weight': 'Poids (kg)',
    'entry.systolic': 'Systolique',
    'entry.diastolic': 'Diastolique',
    'entry.glucose': 'Glycémie (mg/dL)',
    'entry.addData': 'Ajouter des données',
    'entry.uploading': 'Ajout en cours...',
    'entry.uploadCsv': 'Télécharger CSV',
    'entry.chooseCsv': 'Choisir un fichier CSV',
    'entry.upload': 'Télécharger',
    
    // Alerts
    'alert.bloodPressureHigh': 'La tension artérielle est au-dessus de la normale',
    'alert.heartRateAbnormal': 'La fréquence cardiaque est en dehors de la normale',
    'alert.glucoseHigh': 'Le niveau de glycémie est élevé',
    'alert.systemsNormal': 'Tous les systèmes sont normaux. Aucune alerte santé pour le moment.',
    
    // Auth
    'auth.login': 'Se connecter',
    'auth.register': 'Créer un compte',
    'auth.email': 'Adresse e-mail',
    'auth.password': 'Mot de passe',
    'auth.firstName': 'Prénom',
    'auth.lastName': 'Nom',
    'auth.username': 'Nom d\'utilisateur',
    'auth.confirmPassword': 'Confirmer le mot de passe',
    
    // Common
    'common.success': 'Succès',
    'common.error': 'Erreur',
    'common.loading': 'Chargement...',
    'common.bpm': 'bpm',
    'common.kg': 'kg',
    'common.hours': 'heures',
    'common.steps': 'pas',
  }
};

export type Language = 'en' | 'fr';

class I18n {
  private currentLanguage: Language = 'en';

  constructor() {
    // Get saved language from localStorage or default to English
    const savedLang = localStorage.getItem('smartcare-language') as Language;
    if (savedLang && (savedLang === 'en' || savedLang === 'fr')) {
      this.currentLanguage = savedLang;
    }
  }

  setLanguage(lang: Language) {
    this.currentLanguage = lang;
    localStorage.setItem('smartcare-language', lang);
    window.location.reload(); // Simple reload to apply language changes
  }

  getLanguage(): Language {
    return this.currentLanguage;
  }

  t(key: string): string {
    return (translations[this.currentLanguage] as any)[key] || key;
  }

  translate(key: string): string {
    return this.t(key);
  }
}

export const i18n = new I18n();
export const t = (key: string) => i18n.t(key);
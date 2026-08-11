const fs = require('fs');
const path = require('path');

const dirs = ['./screens', './components', './App.js'];

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  if (!content.includes('colors')) return;

  // 1. Update imports
  if (content.includes("import { colors")) {
    content = content.replace(/import\s+\{([^}]*?)colors([^}]*?)\}\s+from\s+['"]\.\.\/util\/theme['"];?/, (match, p1, p2) => {
      const otherImports = [p1, p2].join('').replace(/,/g, ' ').trim().split(/\s+/).filter(Boolean);
      let res = `import { useTheme } from '../util/ThemeContext';\n`;
      if (otherImports.length > 0) {
        res += `import { ${otherImports.join(', ')} } from '../util/theme';`;
      }
      return res;
    });
  } else if (content.includes("import { colors") && filePath === './App.js') {
    content = content.replace(/import\s+\{([^}]*?)colors([^}]*?)\}\s+from\s+['"]\.\/util\/theme['"];?/, (match, p1, p2) => {
      const otherImports = [p1, p2].join('').replace(/,/g, ' ').trim().split(/\s+/).filter(Boolean);
      let res = `import { useTheme } from './util/ThemeContext';\n`;
      if (otherImports.length > 0) {
        res += `import { ${otherImports.join(', ')} } from './util/theme';`;
      }
      return res;
    });
  }

  // 2. Wrap StyleSheet.create
  content = content.replace(/const styles = StyleSheet\.create\(\{/g, 'const getStyles = (colors) => StyleSheet.create({');

  // 3. AppButton variantStyles hack
  if (filePath.includes('AppButton.js')) {
    content = content.replace(/const variantStyles = \{([\s\S]*?)\};/, 'const getVariantStyles = (styles) => ({$1});');
    content = content.replace(/variantStyles\[variant\]/g, 'getVariantStyles(styles)[variant]');
  }

  // 4. Inject hook into components
  // Match export default function XYZ(...) {
  content = content.replace(/export default function\s+\w+\s*\([^)]*\)\s*\{/g, (match) => {
    return `${match}\n  const { colors } = useTheme();\n  const styles = getStyles(colors);`;
  });
  
  // App.js HikesStackNavigator etc...
  if (filePath === './App.js' || filePath.endsWith('App.js')) {
     content = content.replace(/function HikesStackNavigator\s*\([^)]*\)\s*\{/g, (match) => {
       return `${match}\n  const { colors } = useTheme();`;
     });
     content = content.replace(/function ProfileStackNavigator\s*\([^)]*\)\s*\{/g, (match) => {
       return `${match}\n  const { colors } = useTheme();`;
     });
     // App.js tabScreenOptions needs colors
     // Actually, it's easier to just pass colors into tabScreenOptions
     content = content.replace(/const stackScreenOptions = \{/g, 'const getStackScreenOptions = (colors) => ({');
     content = content.replace(/const tabScreenOptions = \{/g, 'const getTabScreenOptions = (colors) => ({');
     
     content = content.replace(/<HikesStack\.Navigator screenOptions=\{stackScreenOptions\}>/g, '<HikesStack.Navigator screenOptions={getStackScreenOptions(colors)}>');
     content = content.replace(/<ProfileStack\.Navigator screenOptions=\{stackScreenOptions\}>/g, '<ProfileStack.Navigator screenOptions={getStackScreenOptions(colors)}>');
     content = content.replace(/<Tab\.Navigator screenOptions=\{tabScreenOptions\}>/g, '<Tab.Navigator screenOptions={getTabScreenOptions(colors)}>');
  }

  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Processed', filePath);
}

function walk(dir) {
  if (dir.endsWith('.js')) {
    processFile(dir);
    return;
  }
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      walk(fullPath);
    } else if (fullPath.endsWith('.js')) {
      processFile(fullPath);
    }
  }
}

dirs.forEach(walk);

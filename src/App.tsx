import siteContent from 'virtual:site-content';
import { ThemeToggle } from './components/ThemeToggle';
import { BiographyBlock } from './components/BiographyBlock';
import { ExperienceBlock } from './components/ExperienceBlock';
import { SkillsBlock } from './components/SkillsBlock';
import { AwardsBlock } from './components/AwardsBlock';
import { LanguagesBlock } from './components/LanguagesBlock';
import { Footer } from './components/Footer';

export function App() {
  const { params, home, author } = siteContent;
  const sections = home.data.sections ?? [];
  const defaultDateFormat = params.locale?.date_format ?? 'Jan 2, 2006';

  return (
    <div className="min-h-screen bg-white text-slate-900 transition-colors duration-200 dark:bg-slate-900 dark:text-slate-100">
      {params.header?.navbar?.enable !== false && (
        <ThemeToggle defaultMode={params.appearance?.mode ?? 'system'} />
      )}

      <main className="space-y-16 pb-4">
        {sections.map((section, idx) => {
          switch (section.block) {
            case 'biography':
              return (
                <BiographyBlock
                  key={`biography-${idx}`}
                  section={section}
                  author={author.data}
                  bioMarkdown={author.content}
                />
              );
            case 'experience':
              return (
                <ExperienceBlock
                  key={`experience-${idx}`}
                  section={section}
                  author={author.data}
                />
              );
            case 'skills':
              return (
                <SkillsBlock
                  key={`skills-${idx}`}
                  section={section}
                  author={author.data}
                />
              );
            case 'awards':
              return (
                <AwardsBlock
                  key={`awards-${idx}`}
                  section={section}
                  author={author.data}
                  dateFormat={defaultDateFormat}
                />
              );
            case 'languages':
              return (
                <LanguagesBlock
                  key={`languages-${idx}`}
                  section={section}
                  author={author.data}
                />
              );
            default:
              return null;
          }
        })}
      </main>

      <Footer params={params} />
    </div>
  );
}

export default App;

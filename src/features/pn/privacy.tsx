import { Link } from '@tanstack/react-router';
import { ArrowLeft, Mail, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Logo } from './shell';
import { ThemeToggle } from './theme';

const supportEmail = 'cesaralbuquerque2000@gmail.com';

export function PrivacyScreen() {
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-5 py-5">
        <Link to="/" aria-label="Voltar ao início"><Logo /></Link>
        <ThemeToggle />
      </header>
      <main className="mx-auto max-w-3xl px-5 pb-16">
        <Button variant="ghost" size="sm" asChild><Link to="/"><ArrowLeft />Voltar ao início</Link></Button>
        <div className="mt-6 flex items-start gap-4">
          <div className="rounded-2xl bg-secondary p-3 text-secondary-foreground"><ShieldCheck className="size-7" /></div>
          <div>
            <p className="eyebrow">PN CLUB</p>
            <h1 className="mt-2 text-3xl font-extrabold">Política de Privacidade</h1>
            <p className="mt-2 text-sm text-muted-foreground">Última atualização: 16 de dezembro de 2026.</p>
          </div>
        </div>

        <div className="mt-8 space-y-5 text-sm leading-7">
          <section className="panel p-5">
            <h2 className="text-lg font-bold">1. Quem controla seus dados</h2>
            <p className="mt-3 text-muted-foreground">O PN CLUB é responsável pelo tratamento dos dados pessoais usados para oferecer acompanhamento integrado entre aluno, Personal e Nutricionista. Para dúvidas ou solicitações sobre privacidade, escreva para <a className="text-violet-bright underline" href={`mailto:${supportEmail}`}>{supportEmail}</a>.</p>
          </section>

          <section className="panel p-5">
            <h2 className="text-lg font-bold">2. Dados que tratamos</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-muted-foreground">
              <li>Cadastro e perfil: nome, e-mail, foto, objetivos e preferências.</li>
              <li>Dados corporais e de saúde informados por você: nascimento, peso, altura, lesões, restrições, rotina, metas, medidas e fotos de evolução.</li>
              <li>Acompanhamento: treinos, cargas, esforço, relatos de dor, refeições, hidratação, check-ins e registros de aderência.</li>
              <li>Comunicação: mensagens, fotos, vídeos, áudios e confirmações de leitura trocados com sua equipe.</li>
              <li>Dados técnicos necessários para autenticação, segurança e funcionamento do serviço.</li>
            </ul>
          </section>

          <section className="panel p-5">
            <h2 className="text-lg font-bold">3. Para que usamos os dados</h2>
            <p className="mt-3 text-muted-foreground">Usamos os dados para autenticar seu acesso, apresentar prescrições, registrar sua evolução, calcular informações de treino e nutrição, permitir a comunicação com a equipe, gerar alertas de acompanhamento, proteger o serviço e cumprir obrigações legais. Dados de saúde são tratados para o acompanhamento solicitado por você e mediante o consentimento registrado no perfil.</p>
          </section>

          <section className="panel p-5">
            <h2 className="text-lg font-bold">4. Quem pode acessar</h2>
            <p className="mt-3 text-muted-foreground">O Personal e a Nutricionista vinculados ao aluno acessam somente as informações necessárias às suas funções. O administrador gerencia convites e vínculos de acesso, sem acesso automático aos detalhes de saúde. Também usamos fornecedores de infraestrutura, armazenamento e autenticação que tratam dados em nosso nome e apenas para operar o serviço. Não vendemos dados pessoais.</p>
          </section>

          <section className="panel p-5">
            <h2 className="text-lg font-bold">5. Armazenamento e segurança</h2>
            <p className="mt-3 text-muted-foreground">Aplicamos controles de acesso por perfil e vínculo com a equipe. Fotos, vídeos e áudios privados usam armazenamento protegido e links temporários de acesso. Os dados são mantidos enquanto a conta estiver ativa ou pelo período necessário para cumprir obrigações legais, resolver disputas e proteger a segurança do serviço.</p>
          </section>

          <section className="panel p-5">
            <h2 className="text-lg font-bold">6. Seus direitos</h2>
            <p className="mt-3 text-muted-foreground">Pela LGPD, você pode solicitar confirmação de tratamento, acesso, correção, portabilidade, informações sobre compartilhamento, revogação do consentimento e eliminação dos dados, quando aplicável. No perfil do PN CLUB, você pode exportar seus registros e excluir sua conta. Também pode fazer uma solicitação pelo e-mail <a className="text-violet-bright underline" href={`mailto:${supportEmail}`}>{supportEmail}</a>.</p>
          </section>

          <section className="panel p-5" id="exclusao">
            <h2 className="text-lg font-bold">7. Como excluir sua conta e seus dados</h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-muted-foreground">
              <li>Entre na sua conta e abra <strong className="text-foreground">Perfil</strong>.</li>
              <li>Em <strong className="text-foreground">Privacidade · LGPD</strong>, selecione <strong className="text-foreground">Excluir conta e dados</strong>.</li>
              <li>Confirme digitando <strong className="text-foreground">EXCLUIR</strong>. Arquivos, registros e acesso associados serão removidos, ressalvadas retenções exigidas por lei.</li>
            </ol>
            <p className="mt-3 text-muted-foreground">Se não conseguir entrar, envie um pedido para <a className="text-violet-bright underline" href={`mailto:${supportEmail}?subject=Excluir%20minha%20conta%20PN%20CLUB`}>{supportEmail}</a> usando o e-mail cadastrado. Podemos solicitar informações para confirmar que o pedido partiu do titular da conta.</p>
          </section>

          <section className="panel p-5">
            <h2 className="text-lg font-bold">8. Atualizações desta política</h2>
            <p className="mt-3 text-muted-foreground">Podemos atualizar esta política para refletir mudanças no serviço ou em obrigações legais. A data da versão mais recente será sempre indicada nesta página. Quando uma mudança exigir novo consentimento, solicitaremos sua autorização novamente.</p>
          </section>
        </div>

        <a className="mt-6 flex items-center gap-2 text-sm font-semibold text-violet-bright" href={`mailto:${supportEmail}`}><Mail className="size-4" />Falar com o suporte do PN CLUB</a>
      </main>
    </div>
  );
}

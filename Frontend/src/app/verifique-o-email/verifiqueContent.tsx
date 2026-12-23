import { authClient } from "@/src/lib/auth-client";
import { useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { useForm, SubmitHandler, Controller } from "react-hook-form";
import { useEffect, useState } from "react";
import { Button } from "@base-ui/react";
import axios from "axios";

export default function VerifiqueContent() {
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userEmail, setUserEmail] = useState<String | undefined>("");

  const params = useSearchParams();

  const router = useRouter();

  type Inputs = {
    otpCode: string;
  };

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<Inputs>();

  const [serverError, setServerError] = useState<string | null>(null);

  const onSubmit: SubmitHandler<Inputs> = async (formData) => {
    setServerError(null);
    setIsSubmitting(true);

    try {
      const { data, error } = await authClient.emailOtp.verifyEmail({
        email: String(userEmail ?? ""),
        otp: formData.otpCode,
      });

      if (error || !data?.status) {
        setServerError(error?.message ?? "Código inválido ou expirado.");
        return;
      }

      const withPending = params.get("with_pending") === "true";

      if (withPending) {
        try {
          const response = await axios.get(
            `${process.env.NEXT_PUBLIC_API_URL}/pagamento-pendente`,
            { withCredentials: true },
          );

          if (response.data?.paymentLink) {
            window.location.replace(response.data.paymentLink);
            return;
          }
        } catch (pendingErr) {
          console.error("Erro ao buscar pagamento pendente:", pendingErr);
          // Se não achou pedido pendente ou sessão não foi enviada no mobile,
          // ainda manda para a home em vez de travar o usuário.
          // window.location.replace("/");
          return;
        }
      }

      // window.location.replace("/");
    } catch (err) {
      console.error("Erro ao verificar OTP:", err);
      setServerError("Erro ao verificar o código. Tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    const checkEmail = async () => {
      const userSession = await authClient.getSession();

      if (userSession.data?.user.emailVerified) {
        router.replace("/");
      } else setLoading(false);

      setUserEmail(userSession.data?.user.email);
    };

    checkEmail();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <img src="/loading-icon.gif" width="50px" />
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex justify-center items-center">
      <div className="w-[88%] md:max-w-[700px] flex flex-col justify-center items-center gap-10">
        <div className="gap-2 md:gap-3 flex justify-center items-center flex-col">
          <h1 className="text-[200%] md:text-[275%] font-archivo text-center leading-9">
            Verifique seu e-mail.
          </h1>
          <p className="font-archivo text-center font-extralight text-[115%]">
            Um e-mail contendo um{" "}
            <span className="font-medium">código de confimação para</span> para{" "}
            <span className="font-medium">validação da sua conta</span> foi
            enviado para o endereço de e-mail cadastrado.
          </p>
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="w-full flex flex-col items-center gap-4"
          >
            <Field className="flex flex-col items-center mt-2 gap-2">
              <Controller
                name="otpCode"
                control={control}
                defaultValue=""
                rules={{
                  required: "Digite o código de 6 dígitos.",
                  minLength: {
                    value: 6,
                    message: "O código deve ter 6 dígitos.",
                  },
                }}
                render={({ field }) => (
                  <InputOTP
                    id="digits-only"
                    maxLength={6}
                    pattern={REGEXP_ONLY_DIGITS}
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    containerClassName="justify-center"
                    className="mx-auto"
                  >
                    <InputOTPGroup className="justify-center">
                      <InputOTPSlot index={0} />
                      <InputOTPSlot index={1} />
                      <InputOTPSlot index={2} />
                      <InputOTPSlot index={3} />
                      <InputOTPSlot index={4} />
                      <InputOTPSlot index={5} />
                    </InputOTPGroup>
                  </InputOTP>
                )}
              />

              {errors.otpCode && (
                <span className="text-sm text-red-400 text-center">
                  {errors.otpCode.message}
                </span>
              )}
            </Field>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-fit shrink-0 self-center whitespace-nowrap rounded-md bg-white/50 px-5 py-2.5 text-sm font-medium"
            >
              {isSubmitting ? "Verificando..." : "Confirmar código"}
            </Button>
            <p
              onClick={async () => {
                const { data, error } =
                  await authClient.emailOtp.sendVerificationOtp({
                    email: `${userEmail}`,
                    type: "email-verification",
                  });
              }}
            >
              Reenviar código
            </p>
          </form>
        </div>
        <img src="logo.png" width="100" />
      </div>
    </div>
  );
}

"use client";

import { Field, FieldLabel, FieldSet, FieldError } from "@/components/ui/field";
import { useForm, SubmitHandler, Controller } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { authClient } from "@/src/lib/auth-client";
import { useState, useEffect } from "react";
import axios from "axios";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import Loading from "../components/loading";

type Inputs = {
  name: string;
  email: string;
  password: string;
};

export default function loginPage() {
  const [alertSwitch, setAlertSwitch] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState<String | undefined>("");
  const [isLeaving, setIsLeaving] = useState(false);

  useEffect(() => {
    const exitTimer = setTimeout(() => {
      setIsLeaving(true);
    }, 5000);

    const removeTimer = setTimeout(() => {
      setIsAlertVisible(false);
    }, 5300);

    const clearState = setTimeout(() => {
      setIsLeaving(false);
    }, 5350);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(removeTimer);
      clearTimeout(clearState);
    };
  }, [alertSwitch]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
    setValue,
  } = useForm<Inputs>();

  const onSubmit: SubmitHandler<Inputs> = async (formData) => {
    const { error: signUpError } = await authClient.signUp.email({
      name: formData.name,
      email: formData.email,
      password: formData.password,
      // callbackURL: `${process.env.NEXT_PUBLIC_FRONTEND_URL}`,
    });

    // const { data, error } = await authClient.emailOtp.sendVerificationOtp({
    //   email: formData.email,
    //   type: "email-verification",
    // });

    if (signUpError) {
      switch (signUpError.code) {
        case "PASSWORD_TOO_SHORT":
          alertSwitch ? setAlertSwitch(false) : setAlertSwitch(true);
          setErrorMessage("A senha é muito curta.");
          setIsAlertVisible(true);
          return;
        case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
          alertSwitch ? setAlertSwitch(false) : setAlertSwitch(true);
          setErrorMessage("Já existe um usuário com este e-mail. Use outro.");
          setIsAlertVisible(true);
          return;
        default:
          alertSwitch ? setAlertSwitch(false) : setAlertSwitch(true);
          setErrorMessage(signUpError.message);
          setIsAlertVisible(true);
          return;
      }
    }

    let params = new URLSearchParams(document.location.search);

    if (params.get("with_pending")) {
      // window.location.replace("/verifique-o-email?with_pending=true");
      try {
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/pagamento-pendente`,
          {
            withCredentials: true,
          },
        );

        window.location.replace(response.data.paymentLink);

        return;
      } catch (e) {
        console.log(e);
        if (axios.isAxiosError(e)) {
          if (e.response?.status == 403) {
            setAlertSwitch(!alertSwitch);
            setErrorMessage(
              "Houve um erro ao fazer a busca do seu pedido. Tente novamente.",
            );
            setIsAlertVisible(true);
          }

          setAlertSwitch(!alertSwitch);
          setErrorMessage(
            "Houve um erro interno do servidor. Por favor, contate um desenvolvedor.",
          );
          setIsAlertVisible(true);
        }
      }
    }

    window.location.replace("/");
  };

  // const validateCPF = (cpf: string) => {
  //   let digitsSum = 0;
  //   let firstVerifier;
  //   let secondVerifier;
  //   let filteredCPF = cpf.replace(/\D/g, "");
  //   let filteredCPFList = filteredCPF.slice(0, -2).split("");
  //   let counter = 10;
  //   let digitMultiplication = 0;

  //   for (let i of filteredCPFList) {
  //     digitMultiplication = counter * parseInt(i);
  //     digitsSum += digitMultiplication;
  //     counter--;
  //   }

  //   if (11 - (digitsSum % 11) >= 10) {
  //     firstVerifier = 0;
  //   } else {
  //     firstVerifier = 11 - (digitsSum % 11);
  //   }

  //   filteredCPFList.push(firstVerifier.toString());

  //   counter = 11;

  //   digitsSum = 0;

  //   for (let i of filteredCPFList) {
  //     digitMultiplication = counter * parseInt(i);
  //     digitsSum += digitMultiplication;
  //     counter--;
  //   }

  //   if (11 - (digitsSum % 11) >= 10) {
  //     secondVerifier = 0;
  //   } else {
  //     secondVerifier = 11 - (digitsSum % 11);
  //   }

  //   filteredCPFList.push(secondVerifier.toString());

  //   return filteredCPFList.join("") == filteredCPF;
  // };

  // const handleChangeCpf = (e: React.ChangeEvent<HTMLInputElement>) => {
  //   const valor = e.target.value
  //     .replace(/\D/g, "")
  //     .replace(/(\d{3})(\d)/, "$1.$2")
  //     .replace(/(\d{3})(\d)/, "$1.$2")
  //     .replace(/(\d{3})(\d{1,2})$/, "$1-$2")
  //     .substring(0, 14);

  //   setValue("cpf", valor, { shouldValidate: true });
  // };

  // const cpfReg = register("cpf", {
  //   required: "Este campo é necessário.",
  //   pattern: {
  //     value: /^(\d{3}\.\d{3}\.\d{3}-\d{2}|\d{11})$/,
  //     message: "Insira um CPF válido.",
  //   },
  //   validate: (fieldValue) =>
  //     validateCPF(fieldValue) || "Insira um CPF válido!",
  // });

  if (loading) {
    return <Loading />;
  }

  return (
    <div className="w-full min-h-screen flex flex-col md:flex-row justify-center items-end bg-gray">
      <div className="w-[50%] min-h-screen justify-center items-center p-20 hidden md:flex">
        <img src="/logo.png" alt="Arapuca" />
      </div>
      <div className="flex flex-col gap-7 md:gap-0 bg-black justify-center items-center w-full md:w-[50%] min-h-screen p-9 shadow-lg">
        <form
          className="w-[70%] flex flex-col gap-4"
          onSubmit={handleSubmit(onSubmit)}
        >
          <div className="flex flex-col gap-0">
            <span className="text-[50px] text-left w-full">Registro</span>
            <span className="text-xl text-left w-full">
              Cadastre-se para visualisar seus ingressos.
            </span>
          </div>
          <FieldSet className="flex flex-col gap-2">
            <Field className="flex flex-col gap-1">
              <FieldLabel className="text-[16px]">Nome</FieldLabel>
              <Input
                type="text"
                {...register("name", { required: "Este campo é necessário." })}
                placeholder="Maria Rocha"
              />
              {errors.email && <span>{errors.name?.message}</span>}
            </Field>
            <Field className="flex flex-col gap-1">
              <FieldLabel className="text-[16px]">E-mail</FieldLabel>
              <Input
                type="text"
                {...register("email", {
                  required: "Este campo é necessário.",
                  pattern: {
                    value: /\S+@\S+\.\S+/,
                    message: "Insira um e-mail válido.",
                  },
                })}
                placeholder="maria.rocha@exemplo.com.br"
              />
              {errors.email && <span>{errors.email.message}</span>}
            </Field>
            <Field className="flex flex-col gap-1">
              <FieldLabel className="text-[16px]">Senha</FieldLabel>
              <Input
                type="password"
                {...register("password", {
                  required: "Este campo é necessário",
                })}
                placeholder="Sua senha"
              />
              {errors.password && <span>{errors.password.message}</span>}
            </Field>
            {/* <Controller
              name="cpf"
              control={control}
              rules={{
                required: true,
              }}
              render={({ field, fieldState }) => (
                <Field
                  className="flex flex-col gap-1"
                  data-invalid={fieldState.invalid}
                >
                  <FieldLabel className="text-[16px]">CPF</FieldLabel>
                  <Input
                    type="text"
                    id="cpf"
                    placeholder="Seu CPF"
                    className="p-6 md:p-3"
                    {...cpfReg}
                    onChange={(e) => {
                      handleChangeCpf(e);
                      cpfReg.onChange(e);
                    }}
                    maxLength={14}
                  />
                  {errors.cpf && <span>{errors.cpf?.message}</span>}
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            /> */}
          </FieldSet>
          <Button type="submit" className="text-[17px] p-5">
            Enviar
          </Button>
        </form>
        <div className="w-full flex justify-center md:hidden">
          <img src="/logo.png" alt="Arapuca" className="w-[20%]" />
        </div>
      </div>
      {isAlertVisible && (
        <Alert
          className={`
        transition-all ease-in-out duration-300 fixed bottom-[10%] left-[25%] md:left-[70%]
        ${!isLeaving ? " animate-in fade-in slide-in-from-right-2" : ""}
        ${isLeaving ? " animate-out fade-out slide-out-to-top2" : ""}
        `}
          variant="destructive"
        >
          <AlertTitle>Erro!</AlertTitle>
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
      )}
    </div>
  );
}

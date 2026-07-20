FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src
COPY ["PropTrading.Web.csproj", "./"]
RUN dotnet restore "PropTrading.Web.csproj"
COPY . .
RUN dotnet build "PropTrading.Web.csproj" -c Release -o /app/build
RUN dotnet publish "PropTrading.Web.csproj" -c Release -o /app/publish /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS final
WORKDIR /app
EXPOSE 8080
ENV ASPNETCORE_URLS=http://+:8080
ENV ASPNETCORE_ENVIRONMENT=Production
COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "PropTrading.Web.dll"]

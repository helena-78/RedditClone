{{/*
Expand the name of the chart.
*/}}
{{- define "django-startup.name" -}}
{{- default .Chart.Name .Values.nameOverride | trunc 63 | trimSuffix "-" }}
{{- end }}

{{/*
Create a default fully qualified app name.
*/}}
{{- define "django-startup.fullname" -}}
{{- if .Values.fullnameOverride }}
{{- .Values.fullnameOverride | trunc 63 | trimSuffix "-" }}
{{- else }}
{{- $name := default .Chart.Name .Values.nameOverride }}
{{- if contains $name .Release.Name }}
{{- .Release.Name | trunc 63 | trimSuffix "-" }}
{{- else }}
{{- printf "%s-%s" .Release.Name $name | trunc 63 | trimSuffix "-" }}
{{- end }}
{{- end }}
{{- end }}

{{/*
Create chart name and version as used by the chart label.
*/}}
{{- define "django-startup.chart" -}}
{{- printf "%s-%s" .Chart.Name .Chart.Version | replace "+" "_" | trunc 63 | trimSuffix "-" }}
{{- end }}

{{/*
Common labels
*/}}
{{- define "django-startup.labels" -}}
helm.sh/chart: {{ include "django-startup.chart" . }}
{{ include "django-startup.selectorLabels" . }}
{{- if .Chart.AppVersion }}
app.kubernetes.io/version: {{ .Chart.AppVersion | quote }}
{{- end }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
{{- end }}

{{/*
Selector labels
*/}}
{{- define "django-startup.selectorLabels" -}}
app.kubernetes.io/name: {{ include "django-startup.name" . }}
app.kubernetes.io/instance: {{ .Release.Name }}
{{- end }}

{{/*
Backend labels
*/}}
{{- define "django-startup.backend.labels" -}}
app: backend
{{ include "django-startup.labels" . }}
{{- end }}

{{/*
Frontend labels
*/}}
{{- define "django-startup.frontend.labels" -}}
app: djst-frontend
{{ include "django-startup.labels" . }}
{{- end }}

{{/*
Postgres labels
*/}}
{{- define "django-startup.postgres.labels" -}}
app: postgres
{{ include "django-startup.labels" . }}
{{- end }}

{{/*
Redis labels
*/}}
{{- define "django-startup.redis.labels" -}}
app: redis
{{ include "django-startup.labels" . }}
{{- end }}

{{/*
Create the name of the service account to use
*/}}
{{- define "django-startup.serviceAccountName" -}}
{{- if .Values.serviceAccount.create }}
{{- default (include "django-startup.fullname" .) .Values.serviceAccount.name }}
{{- else }}
{{- default "default" .Values.serviceAccount.name }}
{{- end }}
{{- end }}

{{/*
Image pull policy
*/}}
{{- define "django-startup.imagePullPolicy" -}}
{{- .Values.backend.image.pullPolicy | default "IfNotPresent" }}
{{- end }}
<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:output method="text" encoding="UTF-8"/>
  <xsl:template match="/">
    <xsl:for-each select="//@src | //pathurl">
      <xsl:if test="contains(.,'&#10;') or contains(.,'&#13;') or *">
        <xsl:message terminate="yes">Invalid reference</xsl:message>
      </xsl:if>
      <xsl:value-of select="."/><xsl:text>&#10;</xsl:text>
    </xsl:for-each>
  </xsl:template>
</xsl:stylesheet>
